// The shops on the ground floors of buildings, each a place of its own. No two are the same size: they are 4.8, 6 or 7.2
// metres wide and as deep as their trade needs. Behind every front from fronts.mjs is a room with something on its walls,
// and behind that, through a door, beads or strips of plastic, the room where the work is done
import { range } from '../pixels.mjs'
import { box, panel, lathe, tube, ball, each, spun } from '../prop-lib.mjs'
import { boxedOf } from '../../scripts/lib/computers.js'
import { flat, put, alone, seen } from './site.mjs'

export function premises(places, props) {
  const talks = (look, more) => ({ play: { move: 'relax', action: 'talk', mood: 'happy', look, ...more } }), stands = (look, more) => ({ play: { move: 'relax', mood: 'happy', look, ...more } })
  // A shop. split is how far back the room for customers goes, d the back wall of the building, and way the opening in the
  // wall between them: where it is, how wide and high, and what hangs in it. pictures are [wall, how far along, height of
  // the foot, texture, width, height, frame], measured from the front on the side walls and from the middle on the back one
  const shop = (name, title, { w, d, split, high = 3.36, floor, floorTile = 1, left: one, right: two = one, back = one, ceiling = 'paint_white', dado, skirting = 'wood_walnut', lamps: { kind = 'panels', at = [], color = '#fdf5d9', power = 1.3, when = 'shop' }, way = {}, rear = {}, pictures = [], parts = [], props = [], eye, look, fov = 72 }) => {
    const W = w - 0.16, z0 = -0.14, deep = split + z0, behind = d - split - 0.12, lit = kind === 'panels' ? [] : at.map(([x, z]) => put(kind, x, z, 0, high - { lamp_pendant: 1, lamp_pendant_glass: 1.14, lamp_track: 0.22, chandelier: 0.9 }[kind])), opening = { x: W / 2 - 0.85, w: 1, high: 2.18, prop: 'doorway_beads', ...way }
    const shell = (W, deep, z0, floor, sides, ceiling, tile = 1) => [panel(floor, [W, deep], [0, 0.01, z0], { turn: [-90, 0, 0], tile, shadow: false }), panel(ceiling, [W, deep], [0, high, z0 - deep], { turn: [90, 0, 0], tile: 1, shadow: false }), sides.map((t, i) => panel(t, [deep, high], [(i ? 1 : -1) * W / 2, 0, z0 - deep / 2], { turn: [0, i ? -90 : 90, 0], tile: 1 }))]
    // Along the foot of the walls, and half way up where there is panelling
    const low = [[dado?.[0], 0.03, 0, dado?.[1]], [skirting, 0.045, 0, 0.12], [dado?.[2] ?? skirting, 0.06, dado?.[1], 0.06]].filter(([t, , y]) => t && y !== undefined)
    const strips = low.map(([t, thick, y, h]) => [each([-1, 1], s => box(t, [thick, h, deep], [s * (W / 2 - thick / 2), y, z0 - deep / 2], { tile: 0.9 })), [[-W / 2, opening.x - opening.w / 2 - 0.02], [opening.x + opening.w / 2 + 0.02, W / 2]].filter(([a, b]) => b - a > 0.1).map(([a, b]) => box(t, [b - a, h, thick], [(a + b) / 2, y, -split + thick / 2], { tile: 0.9 }))])
    const hung = pictures.map(([side, u, y, texture, pw, ph, frame = 'wood_walnut', more]) => {
      const there = side === 'left' ? [90, [-W / 2 + 0.02, y, -u]] : side === 'right' ? [-90, [W / 2 - 0.02, y, -u]] : [0, [u, y, -split + 0.02]]
      return spun([frame && box(frame, [pw + 0.08, ph + 0.08, 0.04], [0, -0.04, 0], { tile: 0.6 }), panel(texture, [pw, ph], [0, 0, 0.024], more)], ...there)
    })
    places[`shop_${name}`] = seen(title, 'shop', eye ?? [W / 2 - 0.7, 1.75, -0.55], look ?? [-W * 0.12, 1.2, -split], {
      fov, wide: w,
      lamps: [...(at.length ? at : [[0, -split / 2]]).map(([x, z]) => ({ at: [x, high - (/pendant/.test(kind) ? 1.15 : 0.5), z], color, power: power * (at.length > 3 ? 0.7 : 1), reach: 3.2, when, room: 'shop' })), { at: [opening.x, 2.5, -split - behind * 0.5], color: rear.color ?? '#fdf5d9', power: rear.power ?? 1.1, reach: 2.6, when, room: 'back' }, { at: [-w * 0.1, 1.5, 1.3], color, power: 0.8, reach: 1.9, when: 'dark' }],
      parts: flat([
        alone(),
        flat([
          shell(W, deep, z0, floor, [one, two], ceiling, floorTile), { shape: 'wall', texture: back, size: [W, high], at: [0, 0, -split], holes: [[opening.x, 0, opening.w, opening.high]], thick: 0.12, reveal: 'paint_white', tile: 1 }, strips, hung,
          kind === 'panels' && at.map(([x, z]) => panel('light_panel', [0.9, 0.35], [x, high - 0.01, z], { turn: [90, 0, 0], shadow: false, when })), parts,
        ]).map(p => ({ ...p, room: 'shop' })),
        flat([shell(W, behind, -split - 0.12, rear.floor ?? 'concrete', [rear.wall ?? 'paint_white', rear.wall ?? 'paint_white'], 'paint_white'), panel(rear.back ?? rear.wall ?? 'paint_white', [W, high], [0, 0, -d], { tile: 1 }), panel('light_panel', [0.9, 0.35], [opening.x, high - 0.01, -split - behind / 2 - 0.3], { turn: [90, 0, 0], shadow: false, when }), rear.parts]).map(p => ({ ...p, room: 'back' })),
      ]),
      props: flat([put(`shop_front_${name}`, 0, 0), opening.prop && put(opening.prop, opening.x, -split - 0.06, 0, 0, { room: 'shop' }), lit.map(p => ({ ...p, room: 'shop' })), flat(props).map(p => ({ ...p, room: 'shop' })), flat(rear.props ?? []).map(p => ({ ...p, room: 'back' }))]),
    })
  }
  const bench = (texture, w, at, turn, seat = 'leather') => spun([box(texture, [w, 0.4, 0.5], [0, 0, 0.25], { tile: 0.8 }), box(seat, [w, 0.1, 0.5], [0, 0.4, 0.26], { tile: 0.5 }), box(seat, [w, 0.5, 0.1], [0, 0.6, 0.06], { tile: 0.5 }), box(texture, [w + 0.04, 0.06, 0.16], [0, 1.1, 0.06], { tile: 0.8 })], turn, at)
  const shelf = (texture, w, at, turn, on = []) => spun([box(texture, [w, 0.04, 0.24], [0, 0, 0.12], { tile: 0.8 }), each([-w / 2 + 0.15, w / 2 - 0.15], x => box('iron_wrought', [0.025, 0.16, 0.18], [x, -0.16, 0.09], { taper: [1, 1.2] })), on], turn, at)

  // ---- Food and drink
  shop('cafe', 'Café', {
    w: 7.2, d: 8, split: 5.7, floor: 'laminate_walnut', left: 'brick_old', right: 'paint_mustard', back: 'tile_metro_sage', dado: ['panel_walnut', 1.05], lamps: { kind: 'lamp_pendant_glass', at: [[-2.5, -1.8], [-2.5, -3.6], [0.6, -4.2], [2, -4.2], [1.6, -1.9]], color: '#ffe6b0', power: 1.5 },
    way: { x: -1.9, prop: 'doorway_beads' },
    pictures: [['left', 1.5, 1.5, 'poster_coffee', 0.8, 1.2, 'plastic_black'], ['left', 2.7, 1.6, 'poster_skyline', 1.1, 0.55], ['left', 2.7, 2.3, 'poster_travel', 0.36, 0.54], ['left', 4, 1.5, 'poster_film', 0.8, 1.2, 'plastic_black'], ['right', 1.6, 1.5, 'poster_beans', 0.7, 1.05], ['right', 2.8, 1.6, 'poster_abstract', 0.6, 0.9, 'metal_gold'], ['right', 4, 1.4, 'board_notices', 1.1, 0.73, 'wood_oak'], ['back', 0.1, 2, 'board_menu_cafe', 1.35, 0.9], ['back', 2.3, 2, 'board_menu_bakery', 1.35, 0.9]],
    parts: [
      box('wood_walnut', [4.2, 1, 0.65], [1.3, 0, -4.2], { tile: 0.8, faces: { front: 'panel_walnut' } }), box('marble_dark', [4.3, 0.05, 0.75], [1.3, 1, -4.2], { tile: 1 }), box('wood_walnut', [4.2, 0.9, 0.5], [1.3, 0, -5.42], { tile: 0.8 }), box('wood_oak', [4.2, 0.04, 0.54], [1.3, 0.9, -5.42], { tile: 0.8 }),
      shelf('wood_oak', 4, [1.3, 1.62, -5.68], 0, each(range(0, 14), i => lathe(['porcelain', 'ceramic_celadon', 'ceramic_blue'][i % 3], [[0.04, 0], [0.055, 0.1]], [-1.8 + i * 0.27, 0.04, 0.12], { open: 'top', double: true, sides: 7 }))), bench('wood_walnut', 3.6, [-3.5, 0, -2.9], 90), panel('carpet_red', [1.4, 2], [1.6, 0.016, -1], { turn: [-90, 0, 0] }),
      box('wood_oak', [0.3, 0.05, 2.6], [3.3, 1, -1.9], { tile: 0.8 }), panel('sign_toilets', [0.48, 0.12], [-1.9, 2.3, -5.68]),
    ],
    props: [
      put('cabinet_cakes', 2.45, -3.6, 0, 0, { scale: 0.86 }), put('till', 0.9, -4.2, 180, 1.05), put('card_reader', 0.55, -4, 180, 1.05), put('cups_takeaway', -0.5, -4.2, 0, 1.05), put('carrier_cups', 1.3, -4.05, 12, 1.05), put('bags_cafe', 1.7, -4.2, 0, 1.05), put('coffee_machine', -0.1, -5.4, 0, 0.94), put('coffee_machine', 0.7, -5.4, 0, 0.94), put('shopkeeper', 0.8, -4.85, 0, 0, talks([0.8, 1.5, -2.6])), put('person_suit', 0.8, -3, 180, 0, talks([0.8, 1.5, -4.9])),
      each([-1.7, -3, -4.2], z => [put('cafe_table', -2.45, z), put('cafe_chair', -1.75, z, -90)]), put('drinker', -3.2, -1.7, 90, 0, { play: { move: 'sit', action: 'drink', mood: 'happy' } }), put('person_casual', -1.75, -3, -90, 0, { play: { move: 'sit', action: 'phone' } }), put('cake', -2.45, -3, 0, 0.74, { scale: 0.8 }), put('flowers_vase', -2.45, -4.2, 0, 0.74),
      each([-1, -1.8, -2.6], z => put('stool_bar', 2.9, z)), put('person_puffer', 2.92, -1.8, 90, 0.3, { play: { move: 'sit', action: 'type' } }), put('laptop', 3.28, -1.8, -90, 1.05), put('plant_monstera', 3.2, -0.6), put('plant_monstera', -0.9, -5.4, 40, 0.94, { scale: 0.6 }), put('basket_hanging', 0, -1.2, 0, 2.5, { scale: 0.8 }),
    ],
    rear: { floor: 'tile_floor', wall: 'tile_metro', parts: [box('metal_brushed', [2.4, 0.9, 0.6], [-1.9, 0, -7.6], { tile: 0.8 }), shelf('metal_brushed', 2.2, [-1.9, 1.6, -7.98], 0)], props: [put('fridge', -0.2, -7.6), put('crate', -2.6, -7.5, 0, 0.9, { scale: 0.6 }), put('microwave', -1.7, -7.6, 0, 0.9)] },
  })
  shop('bakery', 'Bakery', {
    w: 6, d: 7.6, split: 4.9, floor: 'tile_encaustic', left: 'wallpaper_wheat', right: 'wallpaper_wheat', back: 'paint_duck', dado: ['panel_beadboard', 1.1, 'enamel_white'], skirting: 'enamel_white', lamps: { kind: 'lamp_pendant', at: [[-1.8, -2.6], [-0.5, -2.6], [0.8, -2.6], [1.8, -1.4]], power: 1.4 },
    way: { x: 1.9, prop: 'doorway_strips' },
    pictures: [['left', 1.3, 1.4, 'poster_croissant', 0.8, 1.2, 'wood_oak'], ['left', 4.2, 1.5, 'poster_wheat', 0.5, 0.75, 'metal_gold'], ['right', 1.3, 1.45, 'poster_wheat', 0.6, 0.9, 'metal_gold'], ['right', 2.4, 1.4, 'poster_cake', 0.8, 1.2, 'wood_oak'], ['right', 3.6, 1.5, 'board_menu_cafe', 1.05, 0.7], ['back', 0.5, 1.95, 'board_menu_bakery', 1.65, 1.1]],
    parts: [box('wood_oak', [1.5, 0.95, 0.5], [0.6, 0, -4.62], { tile: 0.8 }), box('marble', [1.56, 0.04, 0.54], [0.6, 0.95, -4.62], { tile: 0.8 }), panel('carpet_red', [1.1, 0.7], [1.2, 0.016, -0.35], { turn: [-90, 0, 0] }), box('panel_beadboard', [0.95, 0.94, 0.6], [1.12, 0, -3.02], { tile: 0.8 }), box('marble', [1, 0.04, 0.66], [1.12, 0.94, -3.02], { tile: 0.8 })],
    props: [
      put('rack_bread', -1.7, -4.65), put('cabinet_cakes', -1.85, -3), put('cabinet_sandwiches', -0.15, -3), put('till', 0.9, -3.05, 180, 0.98), put('bags_bakery', 1.38, -3, 0, 0.98), put('boxes_cake', 0.58, -4.62, 0, 0.99), put('basket_bread', 2.62, -3.7), put('shopkeeper', -0.6, -3.85, 0, 0, talks([0.4, 1.5, -1.4])), put('person_dress', 0.3, -1.6, 200, 0, talks([-0.5, 1.5, -3.8])), put('shopper_tweed', 1.5, -1.5, 190, 0, stands([-0.8, 1, -3], { action: 'carry' })),
      put('chiller_open', -2.58, -1.6, 90), put('cake', 0.2, -4.62, 0, 0.99), put('coffee_machine', 0.95, -4.62, 0, 0.99), put('basket_stack_wicker', 2.5, -0.75, 90), put('plant_monstera', 2.55, -4.5, 0, 0, { scale: 0.9 }), put('cafe_table', 2.35, -2.4), put('cafe_chair', 2.35, -1.8, 180), put('flowers_vase', 2.35, -2.4, 0, 0.74),
    ],
    rear: { floor: 'tile_floor', wall: 'tile_metro', back: 'brick_white', color: '#ffd9a0', parts: [box('wood_oak', [1.8, 0.9, 0.7], [-0.6, 0, -6.6], { tile: 0.8 }), each(range(0, 6), i => ball('bread_crumb', 0.09, [-1.2 + i * 0.24, 0.9, -6.5], { squash: 0.6, sides: 7, rings: 4 }))], props: [put('oven_baker', 2, -7.05), put('rack_trays', 1.05, -6.9), put('mixer_dough', -2, -7), each([-2.4, -1.6], x => put('sack', x, -5.6)), put('baker', 1.6, -6, 20, 0, { play: { action: 'hold_both', look: [2, 1.2, -7] } })] },
  })
  shop('chippy', 'Fish and chip shop', {
    w: 4.8, d: 6.8, split: 4.7, floor: 'lino_check', left: 'tile_metro', right: 'tile_metro', back: 'tile_metro_blue', dado: ['tile_metro_blue', 1.1, 'metal_brushed'], skirting: 'plastic_black', lamps: { at: [[-0.9, -1.4], [0.9, -1.4], [-0.9, -3.2], [0.9, -3.2]], color: '#f4f6f8', when: 'always' },
    way: { x: 1.75, prop: 'doorway_strips' },
    pictures: [['left', 1.4, 1.4, 'poster_fish', 0.8, 1.2, 'metal_brushed'], ['left', 3, 1.5, 'poster_travel', 0.6, 0.9, 'metal_brushed'], ['right', 1.5, 1.4, 'poster_lollies', 0.7, 1.05, 'metal_brushed'], ['right', 2.7, 1.6, 'poster_certificate', 0.4, 0.4, 'wood_oak'], ],
    eye: [1.9, 1.75, -0.45], look: [-0.5, 1.4, -4],
    parts: [box('plastic_black', [3, 0.92, 0.05], [-0.6, 2.4, -3.1], { tile: 0.8 }), panel('board_menu_chippy', [2.9, 0.82], [-0.6, 2.45, -3.07], { when: 'always' }), each([-1.9, 0.7], x => box('metal_brushed', [0.02, 0.1, 0.02], [x, 3.3, -3.1])), box('metal_brushed', [0.3, 0.04, 2.2], [-2.18, 1, -1.5], { tile: 0.6 }), box('metal_brushed', [0.8, 1, 0.6], [0.85, 0, -2.7], { tile: 0.7, faces: { front: 'tile_metro_blue' } })],
    props: [put('counter_hot', -0.45, -2.7), put('range_frying', -0.75, -4.28, 0, 0, { scale: 0.98 }), put('till', 0.95, -2.7, 180, 1), put('bags_chippy', 0.6, -2.7, 0, 1), put('shopkeeper', 0.4, -3.4, 0, 0, talks([0.2, 1.5, -1.2], { action: 'hold_both' })), put('person_flannel', 0.5, -1.7, 180, 0, talks([0.4, 1.5, -3.4])), put('person_casual', -1.3, -1.3, -90, 0, { play: { move: 'relax', action: 'eat' } }), put('chiller_open', 2, -3.4, -90)],
    rear: { wall: 'tile_metro', props: [each([-5.4, -6.2], z => put('crate_potatoes', 1.9, z, 90)), put('sack', 0.9, -6.3), put('sack', 0.3, -6.3, 40), put('freezer_chest', -0.9, -6.2)] },
  })

  // ---- Things to read, to play, to give
  shop('books', 'Bookshop', {
    w: 4.8, d: 8, split: 6, floor: 'parquet_herringbone', left: 'paint_navy', back: 'wallpaper_damask_green', ceiling: 'paint_cream', dado: ['panel_walnut', 0.9], lamps: { kind: 'lamp_pendant_glass', at: [[0, -2], [0, -3.4], [-0.9, -4.9]], color: '#ffdf9a', power: 1.6 },
    way: { x: 1.6, prop: 'door_staff', w: 0.98 },
    pictures: [['back', -0.2, 1.5, 'poster_map', 1.5, 1.13, 'metal_gold'], ['back', -1.6, 1.4, 'poster_poets', 0.6, 0.9], ['right', 5.5, 1.45, 'poster_story', 0.55, 0.82], ['left', 5.5, 1.5, 'poster_read', 0.6, 0.9]],
    parts: [
      panel('carpet_red', [1.9, 2.4], [-0.9, 0.018, -3.7], { turn: [-90, 0, 0] }), box('wood_walnut', [1.5, 1, 0.55], [0.45, 0, -5], { tile: 0.8, faces: { front: 'panel_walnut' } }), box('wood_cherry', [1.6, 0.05, 0.65], [0.45, 1, -5], { tile: 0.8 }),
      // Garlands between the shelves
      each(range(0, 9), i => box(['cotton_red', 'cotton_yellow', 'cotton_teal'][i % 3], [0.16, 0.2, 0.01], [-1.9 + i * 0.47, 2.85 - Math.sin(((i + 0.5) / 9) * Math.PI) * 0.25, -1.5], { taper: [0.05, 1], turn: [180, 0, 0] })),
    ],
    props: [
      each([-1.75, -3, -4.25], z => [put('shelves_tall', -2.14, z, 90), put('shelves_tall', 2.14, z, -90)]), put('ladder_library', 1.96, -3, -90), put('table_books', 0.1, -2.2), put('rack_cards', -1.4, -0.75), put('globe_desk', 0.95, -5, 0, 1.05), put('till', 0.1, -5, 180, 1.05), put('bags_books', 0.56, -5, 0, 1.05), put('basket_stack_wicker', 1.55, -1.35, 60), put('person_casual', 0.4, -5.6, 0, 0, { play: { action: 'read' } }), put('armchair', -1.5, -5.3, 60), put('lamp_floor', -2.05, -5.75), put('cat_black_asleep', -0.9, -4.6, 40), put('books_stacked', -0.95, -5.6),
      put('reader', 0.9, -3.3, 110, 0, { play: { move: 'relax', action: 'read', look: [2, 1.4, -3.3] } }), { ...put('shopper', -1.1, -2.4, -70, 0, stands([-2.2, 1.8, -2.2], { action: 'carry' })), wear: { carrier_bakery: 'carrier_books' } },
    ],
    rear: { floor: 'carpet_office', wall: 'paint_cream', props: [put('shelf_files', 0.3, -7.75), put('table_low', 1.5, -7.1), put('teapot', 1.5, -7.1, 0, 0.36), put('cardboard_stack', -0.8, -7.2), put('lamp_floor', 2.1, -7.7)] },
  })
  const cabinets = list => each(list, ([x, z, a], i) => {
    const skin = ['plastic_red', 'plastic_blue', 'plastic_green', 'plastic_yellow'][i % 4]
    return spun([
      box(skin, [0.72, 0.9, 0.7], [0, 0, 0], { tile: 0.8 }), box(skin, [0.72, 0.95, 0.42], [0, 0.9, -0.14], { tile: 0.8 }), box('plastic_black', [0.66, 0.05, 0.3], [0, 0.9, 0.2]), panel(['poster_space_game', 'poster_race_game', 'screen_targeting', 'screen_starmap'][i % 4], [0.54, 0.46], [0, 1.05, 0.08], { when: 'always' }), box(skin, [0.72, 0.24, 0.5], [0, 1.85, -0.1], { faces: { front: ['neon_pink', 'neon_blue', 'neon_green'][i % 3] }, when: 'late' }),
      tube('plastic_red', 0.02, 0.1, [-0.16, 0.95, 0.24], { sides: 5 }), ball('plastic_yellow', 0.035, [-0.16, 1.03, 0.24], { sides: 6, rings: 4 }),
    ], a, [x, 0, z])
  })
  shop('arcade', 'Arcade', {
    w: 7.2, d: 8, split: 6.5, floor: 'carpet_ornate', left: 'wallpaper_space', right: 'void_black', back: 'led_matrix', ceiling: 'void_black', skirting: 'neon_blue', lamps: { at: [[-1.8, -1.6], [1.8, -1.6], [-1.8, -4.4], [1.8, -4.4]], color: '#d78ad2', power: 1.9, when: 'always' },
    way: { x: 2.8, prop: 'door_staff', w: 0.98 },
    pictures: [['left', 5.4, 1.2, 'poster_space_game', 0.9, 1.35, 'neon_pink', { when: 'always' }], ['right', 1.5, 1.3, 'poster_race_game', 0.9, 1.35, 'neon_blue', { when: 'always' }], ['right', 5.2, 1.3, 'poster_space_game', 0.8, 1.2, 'neon_green', { when: 'always' }], ['back', 1.2, 1.3, 'poster_race_game', 0.8, 1.2, 'neon_pink', { when: 'always' }]],
    parts: [
      cabinets([[-3.1, -1.6, 90], [-3.1, -2.6, 90], [-3.1, -3.6, 90], [-2.4, -6, 0], [-1.4, -6, 0], [-0.4, -6, 0], [0, -4, 90], [0.7, -4, -90]]), each([['neon_pink', 2.9], ['neon_blue', 3.05]], ([t, y]) => box(t, [7, 0.05, 0.05], [0, y, -6.44], { when: 'always' })), each([-3.48, 3.48], x => box('neon_pink', [0.05, 0.05, 6.2], [x, 2.95, -3.3], { when: 'always' })),
      // Prizes, under glass
      box('plastic_black', [0.6, 0.9, 1.9], [3.1, 0, -3.5], { tile: 0.8 }), box('neon_green', [0.02, 0.06, 1.9], [2.79, 0.8, -3.5], { when: 'always' }), panel('glass', [1.9, 0.5], [2.8, 0.9, -3.5], { turn: [0, -90, 0], double: true, shadow: false }), each(range(0, 7), i => ball(['plastic_yellow', 'neon_pink', 'plastic_blue', 'plastic_green'][i % 4], 0.12, [3.1, 0.9, -2.75 - i * 0.25], { sides: 8, rings: 5 })),
      each([[-0.9, 0.2], [0, 0.35], [0.9, 0.2]], ([x, y]) => tube(['neon_pink', 'neon_blue', 'neon_green'][Math.round(x + 1)], 0.22, 0.03, [x * 1.4, 2.9 + y * 0.6, -1.4], { sides: 18, open: 'both', double: true, when: 'late' })),
    ],
    props: [
      put('jukebox', 3.15, -2.0, -90), put('stool_bar', -2.4, -2.6), put('person_tshirt', -2.35, -1.6, -90, 0, { play: { move: 'relax', action: 'hold_both', mood: 'joyful', look: [-3.2, 1.2, -1.6] } }), put('person_casual', -1.4, -5.1, 180, 0, { play: { action: 'hands_on_hips', look: [-1.4, 1.2, -6] } }), put('person_jogger', 1.7, -4.4, 90, 0, { play: { action: 'cheer', mood: 'joyful' } }), put('bag_arcade', 3.08, -2.72, -90, 0.9), put('slush_machine', 3.1, -4.9, -90, 0.9), put('crate_metal', 3.1, -4.9, 90), put('cash_machine', -3.25, -4.7, 90, 0, { scale: 0.9 }),
    ],
    eye: [2.6, 1.75, -0.5], look: [-1.6, 1.2, -4.6],
    rear: { floor: 'concrete', wall: 'brick_brown', props: [put('crate_metal', 2.9, -7.6), put('cardboard_stack', 1.8, -7.4), put('server_rack', 0.6, -7.6)] },
  })
  shop('flowers', 'Flower shop', {
    w: 4.8, d: 6.8, split: 4.5, floor: 'tile_terracotta', left: 'paint_sage', right: 'wallpaper_botanical', back: 'paint_blush', dado: ['panel_beadboard', 1, 'enamel_white'], skirting: 'enamel_white', lamps: { kind: 'lamp_pendant', at: [[-0.9, -1.5], [0.8, -1.5], [-0.9, -3.4]], power: 1.6 },
    way: { x: 1.65, prop: 'doorway_strips' },
    pictures: [['back', -0.3, 1.75, 'board_menu_flowers', 0.95, 0.95], ['back', -1.6, 1.4, 'poster_bouquet', 0.75, 1.12, 'enamel_white'], ['right', 1, 1.5, 'poster_rose', 0.5, 0.75, 'metal_gold'], ['right', 1.75, 1.5, 'poster_tulip', 0.5, 0.75, 'metal_gold'], ['right', 2.5, 1.5, 'poster_fern', 0.5, 0.75, 'metal_gold'], ['right', 3.6, 1.45, 'poster_bouquet', 0.7, 1.05, 'enamel_white'], ['left', 3.9, 1.5, 'poster_fern', 0.6, 0.9, 'wood_oak']],
    parts: [
      each([-1.2, -2.8], z => box('wood_beam', [4.6, 0.14, 0.12], [0, 3.1, z], { tile: 1 })), panel('sign_open', [0.5, 0.25], [0.5, 2.5, -4.48], { when: 'shop' }),
      // Dried bunches hung by their stalks
      each(range(0, 7), i => [ball(['leaves', 'ivy', 'leaves_dark'][i % 3], 0.1, [-2 + i * 0.35, 2.62, -2.8], { squash: 1.6, sides: 7, rings: 4, tile: 0.3 }), box('paper', [0.06, 0.2, 0.06], [-2 + i * 0.35, 2.92, -2.8], { tile: 0.3 })]),
    ],
    props: [
      put('stand_flowers', 1.65, -2.2, -90), put('shelf_plants', -2.3, -1.9, 90, 1.25), each(['roses', 'tulips', 'sunflowers', 'lilies', 'irises'], (k, i) => put(`bucket_${k}`, -2.08, -1 - i * 0.44)), each([['roses', -1.66, -1.2], ['lilies', -1.62, -1.75], ['sunflowers', -1.66, -2.3], ['irises', 0.5, -0.7], ['tulips', 0.95, -0.66]], ([k, x, z]) => put(`bucket_${k}`, x, z)), put('bench_florist', -0.75, -3.3), put('till', -0.1, -3.2, 180, 0.94), put('roll_wrapping', -1.15, -3.45, 0, 0.94), put('bags_flowers', 0.35, -4.1, 0, 0.9), put('crate', 0.35, -4.1, 0, 0, { scale: 1.5 }), each([[0.1, -2.9], [-1.7, -2.9]], ([x, z]) => put('basket_wicker', x, z, 30)),
      put('florist', -0.9, -4, 0, 0, talks([0.4, 1.4, -1.6], { action: 'hold' })), put('person_flannel', 0.2, -2, 200, 0, stands([-0.9, 1.4, -4], { action: 'hold' })), put('basket_hanging', -0.2, -1.2, 0, 2.42), put('basket_hanging', 1.2, -1.2, 50, 2.36), put('basket_hanging', 1.1, -2.8, 20, 2.4), put('basket_hanging', -1.8, -1.2, 80, 2.44, { scale: 0.8 }), put('plant_monstera', 0.75, -4.2), put('rack_cards', 1.95, -3.8),
    ],
    rear: { floor: 'concrete', wall: 'panel_white', color: '#d6eefc', parts: [box('metal_brushed', [1.6, 0.9, 0.6], [-0.6, 0, -6.4], { tile: 0.8 })], props: [put('stand_flowers', 1.5, -6.2), put('bucket_roses', 0.4, -5.6), put('bucket', 0, -5.4)] },
  })

  // ---- Looking after people
  shop('pharmacy', 'Pharmacy', {
    w: 7.2, d: 8, split: 5.5, floor: 'terrazzo', left: 'paint_white', back: 'paint_sage', dado: ['panel_white', 0.9, 'plastic_green'], skirting: 'plastic_grey', ceiling: 'ceiling_tile', lamps: { at: [[-2, -1.4], [2, -1.4], [-2, -3.4], [2, -3.4], [0, -2.4]], color: '#f4f6f8', power: 1.5 },
    way: { x: -2.75, prop: 'door_staff', w: 0.98 },
    pictures: [['left', 0.9, 1.3, 'poster_jab', 0.7, 1.05, 'plastic_white'], ['right', 1.4, 1.3, 'poster_sun_care', 0.8, 1.2, 'plastic_white'], ['right', 2.6, 1.4, 'poster_eye_chart', 0.6, 0.9, 'plastic_white'], ['right', 4.9, 1.6, 'poster_certificate', 0.5, 0.5, 'metal_gold'], ['right', 3.6, 1.35, 'poster_teeth', 0.7, 1.05, 'plastic_white']],
    parts: [box('plastic_green', [4.8, 0.36, 0.08], [1, 2.6, -5.42], { tile: 0.8 }), each([-0.9, 1, 2.9], x => panel('sign_pharmacy', [0.3, 0.3], [x, 2.63, -5.37])), panel('sign_surgery', [0.48, 0.12], [-2.75, 2.28, -5.48])],
    props: [
      each([-0.9, 0.4, 1.7, 2.96], x => put('shelf_medicine', x, -5.28)), put('counter_pharmacy', 1.2, -3.9), put('bags_pharmacy', 1.45, -3.95, 0, 1.02), put('scientist', 0.6, -4.6, 0, 0, talks([0.4, 1.5, -2.4])), { ...put('shopper_tweed', 0.5, -3, 180, 0, talks([0.6, 1.5, -4.6], { action: 'carry' })), wear: { carrier_bakery: 'carrier_pharmacy' } }, put('shopper_basket', -2.3, -2.7, -90, 0, stands([-3.3, 1.2, -2.6], { action: 'hold_left' })), each([-1.9, -3.2], z => put('shelf_medicine', -3.3, z, 90)), put('shelf_toiletries', -1.3, -2.2, 90, 0, { scale: 0.9 }),
      put('seats_waiting', 3.15, -2.2, -90), put('person_dress', 3.1, -1.7, -90, 0.02, { play: { move: 'sit', action: 'phone' } }), put('scales_weighing', -3.2, -4.4, 90), put('rack_leaflets', -1.7, -4.9), put('basket_stack', -0.9, -0.7), put('plant_monstera', 3.2, -3.6),
    ],
    rear: { floor: 'terrazzo', wall: 'paint_white', color: '#eef4ff', props: [put('chair_dentist', -2.4, -6.9, 30), put('desk', -0.6, -7.5), put('scales_weighing', -3.2, -7.5)] },
  })
  shop('dentist', 'Dental surgery', {
    w: 6, d: 8, split: 4.3, floor: 'laminate_oak', left: 'paint_white', right: 'paint_duck', back: 'paint_white', ceiling: 'ceiling_tile', skirting: 'enamel_white', dado: ['panel_white', 0.9, 'enamel_white'], lamps: { at: [[-1.4, -1.6], [1.4, -1.6], [0, -3.2]], color: '#f4f6f8', power: 1.5 },
    way: { x: 1.2, w: 2.2, high: 2.5, prop: null },
    pictures: [['left', 1.6, 1.3, 'poster_teeth', 0.8, 1.2, 'enamel_white'], ['left', 3.2, 1.5, 'poster_paintings', 1.1, 0.55, 'wood_oak'], ['right', 2.6, 1.4, 'poster_skyline', 1.2, 0.6, 'wood_oak'], ['back', -1.6, 1.6, 'poster_certificate', 0.45, 0.45, 'metal_gold'], ['back', -1, 1.6, 'poster_certificate', 0.45, 0.45, 'metal_gold']],
    parts: [
      box('enamel_white', [2, 1.05, 0.5], [-1.6, 0, -3.1], { tile: 0.8 }), box('laminate_oak', [2.1, 0.05, 0.62], [-1.6, 1.05, -3.1], { tile: 0.8 }), panel('decal_dentist', [1.1, 0.55], [-1.6, 0.3, -2.84], { double: true, shadow: false }), box('aluminium', [0.05, 2.5, 0.1], [1.2, 0, -4.36]), panel('window_clear', [1.06, 2.5], [0.64, 0, -4.36], { double: true, shadow: false }), panel('glass_frosted', [1.06, 1], [0.64, 0.5, -4.35], { double: true, shadow: false }), panel('sign_surgery', [0.5, 0.125], [1.8, 2.6, -4.28]),
    ],
    props: [put('seats_waiting', 2.55, -1.8, -90), put('person_flannel', 2.5, -2.3, -90, 0.02, { play: { move: 'sit', mood: 'afraid' } }), put('table_waiting', 1.3, -1.7, 90), put('operator', -1.6, -3.75, 0, 0, { play: { move: 'sit', action: 'type', look: [0.6, 1.3, -1.6] } }), put('chair_office', -1.6, -3.75), put('laptop', -1.5, -3.15, 180, 1.1), put('water_cooler', -2.65, -1.2, 90), put('plant_monstera', 0.1, -0.7), put('rack_leaflets', -2.7, -2.1, 90)],
    rear: { floor: 'terrazzo', wall: 'paint_white', back: 'paint_duck', color: '#f4f6f8', power: 1.6, parts: [box('plastic_white', [3.4, 0.9, 0.5], [0.4, 0, -7.7], { tile: 0.8, faces: { front: 'cupboard' } }), box('marble', [3.5, 0.04, 0.54], [0.4, 0.9, -7.7], { tile: 0.8 }), panel('poster_teeth', [0.6, 0.9], [2, 1.5, -7.97]), panel('screen_nature', [1.1, 0.62], [0.5, 1.6, -7.97], { when: 'shop' })], props: [put('chair_dentist', 1, -6.1, -20), put('scientist', 0.1, -6.2, 60, 0, { play: { action: 'hold', look: [1, 1, -6.4] } })] },
  })
  shop('barber', 'Barber', {
    w: 4.8, d: 6.8, split: 5.1, floor: 'lino_check', left: 'paint_brick', right: 'brick_white', back: 'paint_brick', ceiling: 'paint_cream', dado: ['tile_check_red', 0.9, 'wood_ebony'], skirting: 'wood_ebony', lamps: { kind: 'lamp_pendant', at: [[-0.9, -1.5], [-0.9, -3], [-0.9, -4.4]], color: '#ffe6b0', power: 1.6 },
    way: { x: 1.55, prop: 'doorway_beads' },
    pictures: [['right', 1.3, 1.3, 'poster_haircuts', 0.8, 1.2, 'wood_ebony'], ['right', 2.5, 1.4, 'board_cuts', 0.62, 0.93, 'wood_ebony'], ['right', 3.6, 1.4, 'poster_film', 0.7, 1.05, 'wood_ebony'], ['back', -0.4, 1.3, 'poster_fashion_portrait', 0.9, 1.35, 'wood_ebony'], ['back', 0.5, 1.5, 'poster_certificate', 0.4, 0.4, 'metal_gold']],
    parts: [bench('wood_ebony', 2.6, [2.3, 0, -2.4], -90, 'leather_black')],
    props: [
      each([-1.5, -2.9, -4.3], (z, i) => [put('station_barber', -2.28, z, 90), put('chair_barber', -1.2, z, -90 + [0, 12, -30][i])]), put('person_suit', -1.2, -1.5, -90, 0.12, { play: { move: 'sit', mood: 'calm' } }), put('barber', -0.55, -1.55, -90, 0, { play: { action: 'hold_both', look: [-1.2, 1.35, -1.5] } }), put('person_flannel', 1.9, -2.2, -90, 0, { play: { move: 'sit', action: 'read' } }), put('dustbin', 2, -4.6, 0, 0, { scale: 0.7 }), put('broom', 0.7, -4.95, 0), put('rack_magazines', 2.05, -0.75, -90, 0, { scale: 0.7 }),
    ],
    rear: { floor: 'lino_check', wall: 'paint_cream', props: [put('sink', 1.4, -6.45), put('cardboard_stack', 0.2, -6.3)] },
  })
  shop('launderette', 'Launderette', {
    eye: [2.9, 1.75, -0.6], look: [-2, 1, -4],
    w: 7.2, d: 7, split: 5.9, floor: 'lino_check', left: 'tile_metro', right: 'wallpaper_retro', back: 'paint_duck', ceiling: 'ceiling_tile', skirting: 'plastic_blue', lamps: { at: [[-2, -1.5], [1.6, -1.5], [-2, -4], [1.6, -4]], color: '#eef4ff', power: 1.5, when: 'always' },
    way: { x: 2.8, prop: 'door_staff', w: 0.98 },
    pictures: [['right', 1.5, 1.4, 'poster_travel', 0.8, 1.2, 'plastic_blue'], ['right', 2.8, 1.4, 'board_laundry', 1.2, 0.8, 'plastic_black'], ['right', 4.3, 1.4, 'board_notices', 1.2, 0.8, 'wood_oak'], ['back', 1.7, 1.4, 'poster_abstract', 0.7, 1.05, 'plastic_white']],
    parts: [box('plastic_blue', [0.5, 0.14, 4.4], [-3.28, 0, -3.1], { tile: 0.8 }), box('laminate_oak', [0.72, 0.04, 4.6], [-3.18, 1.1, -3.1], { tile: 0.8 }), panel('decal_laundry', [2.2, 1.1], [-3.5, 1.7, -3], { turn: [0, 90, 0], double: true, shadow: false }), box('metal_brushed', [0.04, 0.04, 2.4], [0.4, 1.9, -3.2]), each([-2.1, -4.3], z => box('metal_brushed', [0.04, 1.9, 0.04], [0.4, 0, z]))],
    props: [
      each(range(0, 6), i => put('washing_machine', -3.16, -1.3 - i * 0.74, 90, 0.14)), each(range(0, 5), i => put('dryer_stack', -2.6 + i * 0.84, -5.5)), put('table_laundry', -0.6, -2.6, 90), put('bench', 1.9, -2.2, 90), put('bench', 1.9, -3.9, 90), put('reader', 1.9, -2.2, -90, 0, { play: { move: 'sit', action: 'read' } }), put('person_tshirt', -2.1, -3.1, -90, 0, { play: { move: 'crouch', look: [-3.1, 0.6, -3.1] } }), put('basket_laundry', -2.3, -3.8), put('bag_laundry', 1.2, -1.4, 80), put('bag_laundry', -1.5, -1.6, 10), put('person_casual', 2.9, -3, -90, 0, { play: { action: 'phone' } }), put('chiller_open', 3.2, -5.2, -90), put('plant_monstera', 3.2, -0.6),
    ],
    rear: { wall: 'brick_white', props: [put('server_rack', 2.6, -6.75, 0, 0, { scale: 0.8 })] },
  })

  // ---- Things with plugs, things to wear, places to live
  shop('electronics', 'Electronics shop', {
    w: 7.2, d: 7.8, split: 6, floor: 'floor_shop', left: 'paint_navy', right: 'paint_white', back: 'paint_navy', ceiling: 'plastic_black', skirting: 'plastic_black', lamps: { kind: 'lamp_track', at: [[-1.8, -2], [1.8, -2], [-1.8, -4.2], [1.8, -4.2]], color: '#eef4ff', power: 1.8 },
    way: { x: 2.8, prop: 'door_staff', w: 0.98 },
    pictures: [['back', -1.2, 2.2, 'poster_skyline', 1.5, 0.75, 'plastic_black'], ['right', 1.2, 1, 'poster_phone', 1, 1.5, 'plastic_black'], ['right', 5, 1, 'poster_phone', 1, 1.5, 'plastic_black'], ['left', 5.4, 1.2, 'poster_race_game', 0.8, 1.2, 'plastic_black']],
    parts: [box('plastic_white', [2, 1, 0.6], [1.0, 0, -5], { tile: 0.8 }), box('neon_blue', [2, 0.04, 0.62], [1.0, 0.9, -5], { when: 'shop' }), panel('carpet_office', [2.6, 2], [-1.5, 0.016, -3], { turn: [-90, 0, 0], tile: 1 })],
    props: [
      put('wall_televisions', -3.5, -3, 90, 0.2), put('sofa', -1.1, -3, -90, 0, { scale: 0.95 }), put('person_flannel', -1.1, -2.6, -90, 0, { play: { move: 'sit', mood: 'joyful' } }), put('table_phones', 1.5, -1.9), put('table_laptops', 1.5, -3.5), put('person_casual', 1.6, -1.2, 180, 0, { play: { action: 'hold', look: [1.5, 1, -2] } }), put('shelf_headphones', 3.5, -2.9, -90, 0.1), put('shelf_graphics', -2.6, -5.98), put('shelf_parts', 0.2, -5.98), put('board_flash_cables', -1.2, -5.98), put('shelf_discs', 1.55, -5.98), put('till', 1.3, -5, 180, 1), put('bags_electronics', 1.75, -5, 0, 1), put('bag_electronics', -0.75, -2.1, 80), put('basket_stack', 3.1, -0.7), put('operator', 0.7, -5.45, 0, 0, talks([1.4, 1.5, -2], { move: 'relax' })), put('speaker', -3.1, -5.2, 60), put('speaker', -3.1, -0.9, 110), put('monitor', 0.5, -5, 180, 1),
    ],
    rear: { props: [put('pallet_stocked', 1.6, -7), put('cardboard_stack', 2.9, -7.4)] },
  })
  // Everything new, with room to walk: parts along the left, screens along the right, and in the middle what one may try
  const shows = (name, x, z, turn, y, more) => put(name, x, z, turn, y, { screen: 'demo', ...more })
  shop('superstore', 'Computer superstore', {
    w: 12, d: 12.6, split: 10.2, floor: 'floor_shop', left: 'paint_white', right: 'paint_navy', back: 'paint_navy', ceiling: 'plastic_black', skirting: 'plastic_black', lamps: { kind: 'lamp_track', at: [[-3.8, -2], [0, -2.2], [3.8, -2], [-3.8, -5.4], [0, -5.8], [3.8, -5.4], [-3.8, -8.6], [1.2, -8.4], [4.2, -8.6]], color: '#eef4ff', power: 2 },
    way: { x: 4.9, prop: 'door_staff', w: 0.98 }, eye: [4.3, 2.15, -0.5], look: [-1.6, 0.85, -7], fov: 78,
    pictures: [['left', 9.75, 1.1, 'poster_race_game', 0.7, 1.05, 'plastic_black'], ['right', 9.2, 1.1, 'poster_flagship', 0.9, 1.35, 'plastic_black'], ['right', 6, 2.02, 'sign_aisle_screens', 2.4, 0.4, 'plastic_black'], ['back', 2.4, 2.1, 'poster_flagship', 0.6, 0.9, 'plastic_black']],
    parts: [
      panel('carpet_office', [5.2, 3.1], [-1.5, 0.016, -4.7], { turn: [-90, 0, 0], tile: 1 }),
      // The pay desk, and the long bench of monitors
      box('plastic_white', [3, 0.96, 0.66], [1.9, 0, -8.6], { tile: 0.8 }), box('void_black', [3.1, 0.04, 0.74], [1.9, 0.96, -8.6], { tile: 0.8 }), box('light_strip_lit', [3, 0.03, 0.01], [1.9, 0.86, -8.262], { when: 'shop', shadow: false }),
      box('plastic_white', [0.62, 0.78, 4.4], [5.55, 0, -6], { tile: 0.8 }), box('laminate_oak', [0.7, 0.04, 4.5], [5.55, 0.78, -6], { tile: 0.9 }), box('light_strip_lit', [0.01, 0.02, 4.4], [5.2, 0.75, -6], { when: 'shop', shadow: false }),
    ],
    props: [
      ['shelf_graphics', 'shelf_parts', 'shelf_storage', 'shelf_gaming', 'shelf_laptops'].map((name, i) => put(name, -5.88, -1.35 - i * 1.32, 90)), put('shelf_cases', -5.88, -8.25, 90),
      put('cabinet_graphics', 5.62, -1.3, -90), put('cabinet_rare', 5.62, -2.7, -90),
      ['monitor_gaming_27', 'monitor_ips_22', 'aio_studio', 'monitor_gaming_27', 'aio_slim_coral', 'aio_slim_blue'].map((name, i) => [shows(name, 5.62, -4.15 - i * 0.74, -90, 0.82), put(`ticket_stand_${['329', '149', '1899', 'sold_out', '799', '799'][i]}`, 5.28, -4.33 - i * 0.74, -90, 0.82)]),
      shows('video_wall', -1.9, -10.05, 0, 0.3), put('counter_build', -2.2, -7.5), put('computer_gaming', -2.8, -7.5, 62, 0.905), put('worker', -2.4, -8.35, 0, 0, talks([-2, 1.4, -6], { action: 'type' })), put('person_flannel', -1.9, -6.5, 180, 0, stands([-2.4, 1.1, -7.5], { action: 'think' })),
      // Two places to play
      [[-2.9, 'person_puffer', 'computer_gaming'], [-0.5, 'person_tshirt', 'computer_gaming_white']].map(([x, who, tower]) => [put('desk_demo', x, -4.9), shows('monitor_gaming_27', x - 0.1, -5.02, 0, 0.9), put('keyboard_gaming', x - 0.16, -4.68, 0, 0.9), put('mouse_gaming', x + 0.24, -4.66, 0, 0.9), put(tower, x + 0.62, -4.98, 24, 0.9), put(who, x - 0.02, -4.12, 180, 0, { play: { move: 'relax', action: 'type', mood: 'joyful', look: [x - 0.1, 1.1, -5] } })]),
      // Back to back, with boxes on both sides
      put('shelf_gaming', 2.6, -5.5), put('shelf_parts', 2.6, -5.5, 180), put('shelf_desk', 1.3, -5.5), put('board_accessories', 1.3, -5.5, 180), put('stack_boxes', 3.75, -5.3, 80),
      // A table of laptops by the door, open and running, with stools to no purpose
      put('table_show', 1.7, -3, 0), ['slim_silver', 'gaming', 'slim_coral', 'studio', 'fold'].map((name, i) => shows(`laptop_${name}`, 0.86 + i * 0.42, -2.95 + (i % 2) * 0.04, (i - 2) * -4, 0.9, { play: { open: { lid: name === 'fold' ? 0.4 : 1 } } })), ['999', '1899', '999', '1899', '499'].map((price, i) => put(`ticket_stand_${price}`, 0.86 + i * 0.42, -2.62, 0, 0.9)), put('person_casual', 2.4, -4.3, 170, 0, stands([2.5, 1.2, -5.2], { action: 'hold' })),
      put('till', 2.9, -8.6, 180, 1), put('card_reader', 2.5, -8.42, 180, 1), put('tray_processors', 1.75, -8.55, 0, 1), put('operator', 2.5, -9.2, 0, 0, talks([1.3, 1.5, -7.6])), boxedOf(props, 'box_graphics_white', 'sold', { at: [1.02, 1, -8.6], turn: [0, 8, 0], open: 0.8 }), put('shopper_tweed', 1.3, -7.75, 170, 0, talks([2.4, 1.5, -9.2])),
      put('sign_hanging_graphics', -4.4, -3, 0, 2.5), put('sign_hanging_gaming', -1.7, -2.5, 0, 2.5), put('sign_hanging_laptops', 1.7, -3, 0, 2.5), put('basket_stack', -1.7, -0.7), put('stack_boxes', -4.5, -0.8, 14), put('poster_stand', 3.7, -0.75, 10), put('person_dress', 4.75, -2.1, 90, 0, stands([5.5, 1.2, -1.5], { action: 'hands_on_hips' })),
    ],
    rear: { props: [put('pallet_stocked', 3.2, -11.8), put('stack_boxes', 4.9, -12, 4), put('cardboard_stack', 1.6, -12.1), put('stack_boxes', -2, -12, -6)] },
  })
  // One room, one owner, and twenty years of stock
  shop('computers', 'Computer shop', {
    w: 4.8, d: 7.8, split: 5.6, floor: 'carpet_office', left: 'paint_cream', right: 'paint_cream', back: 'paint_mustard', ceiling: 'ceiling_tile', skirting: 'plastic_grey', lamps: { at: [[-0.7, -1.4], [0.9, -2.9], [-0.7, -4.4]], color: '#f6f3e2', power: 1.3 },
    way: { x: 1.75, prop: 'doorway_strips' }, eye: [1.75, 1.8, -0.45], look: [-0.5, 0.95, -4.4], fov: 80,
    pictures: [['right', 1.1, 1.2, 'poster_accelerator', 0.8, 1.2, 'plastic_black'], ['right', 2.75, 1.75, 'poster_space_game', 0.5, 0.75, 'plastic_black'], ['back', -0.35, 2.1, 'sign_repairs', 1.5, 0.75, 'plastic_white'], ['back', -1.75, 2, 'poster_accelerator', 0.5, 0.75, false]],
    parts: [
      box('wood_pine', [2.1, 0.95, 0.55], [-0.25, 0, -4.1], { tile: 0.8 }), box('laminate_oak', [2.2, 0.04, 0.65], [-0.25, 0.95, -4.1], { tile: 0.9 }),
      // A board on brackets behind it, for boxes that came back
      shelf('wood_pine', 2, [-0.3, 1.5, -5.58], 0),
    ],
    props: [
      // In the window
      put('computer_beige', -1.95, -0.48, 18, 0.5), shows('monitor_crt_17', -1.45, -0.5, 8, 0.5), put('computer_beige', -0.85, -0.48, -14, 0.5), shows('monitor_crt_20', -0.2, -0.52, 0, 0.5), put('ticket_stand_written', -1.1, -0.2, 0, 0.5), put('ticket_stand_sale', 0.2, -0.18, 0, 0.5), put('box_graphics_accelerator', 0.45, -0.55, -20, 0.5),
      ['shelf_parts_old', 'shelf_graphics_old', 'shelf_games'].map((name, i) => put(name, -2.3, -1.55 - i * 1.3, 90)),
      put('bench_computers', 1.88, -2.75, -90), put('computer_beige_open', 1.88, -2.5, -36, 0.905), shows('monitor_crt_17', 1.95, -3.3, -80, 0.905), put('keyboard_beige', 1.63, -3.25, -84, 0.905), put('bin_bargain', 0.35, -2.1, 8), put('shelf_desk_old', 2.3, -4.36, -90), put('board_tools', -2.28, -5.05, 90, 0, { scale: 0.72 }),
      put('till', 0.4, -4.1, 180, 0.99), shows('monitor_lcd_15', -0.1, -4.15, 150, 0.99), put('tray_processors', -0.95, -4.08, 0, 0.99), put('box_processor_900', -0.52, -4.02, 16, 0.99), put('operator', -0.35, -4.75, 0, 0, talks([-0.4, 1.5, -2.6], { action: 'hands_on_hips' })), put('person_flannel', -0.65, -3.15, 180, 0, talks([-0.35, 1.5, -4.8], { action: 'hold' })),
      [['box_drive_dvd', -1.05], ['box_psu_300', -0.75], ['box_processor_dual', -0.45], ['box_graphics_2d', -0.15], ['box_memory_green', 0.18], ['box_drive_hdd_35', 0.45]].map(([name, x]) => put(name, x, -5.45, 0, 1.54)),
    ],
    rear: { props: [put('shelf_files', 0.3, -7.55), put('stack_boxes_old', -1.2, -7.4), put('cardboard_stack', 1.8, -7.4)] },
  })
  shop('boutique', 'Boutique', {
    w: 6, d: 7.4, split: 5.9, floor: 'wood_parquet', left: 'paint_cream', right: 'paint_cream', back: 'paint_plum', ceiling: 'plaster', skirting: 'enamel_white', lamps: { kind: 'lamp_track', at: [[-1.6, -2.2], [1.6, -2.2], [-1.6, -4.4], [1.6, -4.4]], color: '#fff0dc', power: 1.9 },
    way: { x: -2.2, prop: 'door_staff', w: 0.98 },
    pictures: [['left', 1.5, 0.9, 'poster_fashion_dress', 1.2, 1.8, 'metal_gold'], ['left', 5.2, 1, 'poster_fashion_portrait', 0.9, 1.35, 'metal_gold'], ['right', 1.6, 0.9, 'poster_fashion_coat', 1.2, 1.8, 'metal_gold'], ['back', 0.05, 1.75, 'poster_fashion_wide', 2.4, 1.2, 'metal_gold']],
    parts: [panel('carpet_ornate', [2, 2.6], [0, 0.016, -2.4], { turn: [-90, 0, 0] }), box('marble', [1.7, 1, 0.55], [-0.2, 0, -5], { tile: 1 }), box('marble_dark', [1.76, 0.04, 0.6], [-0.2, 1, -5], { tile: 1 }), box('metal_gold', [1.72, 0.04, 0.02], [-0.2, 0.12, -4.72])],
    props: [
      each([[-2.1, 'dress', 20], [1.5, 'coat', -14], [2.3, 'summer', -24]], ([x, kind, a]) => put(`mannequin_${kind}`, x, -0.62, a, 0.18)), put('mannequin_casual', -1.55, -0.62, -10, 0.18), put('rail_wall', -2.88, -3.3, 90), put('rail_wall', 2.88, -3.7, -90), put('table_folded', 0, -2.3), put('rail_clothes', -1.5, -3.9, 14), put('sofa', 1.3, -3.6, 200, 0, { scale: 0.7 }), put('person_suit', 1.3, -3.6, 200, 0, { play: { move: 'sit', action: 'phone' } }), put('cubicle_fitting', 1.75, -4.75, 0, 0, { scale: 0.98 }), put('till', 0.1, -5, 180, 1.04), put('bags_boutique', 0.46, -5, 0, 1.04), each([[0.72, -3.1, 20], [0.5, -3.4, -30]], ([x, z, a]) => put('bag_boutique', x, z, a)), put('boxes_shoes', 2.62, -1.2, -90),
      put('model', -0.4, -5.45, 0, 0, talks([0.4, 1.5, -2.2])), { ...put('shopper', 0.2, -3.2, 10, 0, stands([0, 0.9, -2.3], { action: 'carry' })), wear: { carrier_bakery: 'carrier_boutique' } }, put('shelf_shoes', 2.9, -2.1, -90), put('flowers_vase', -0.8, -5, 0, 1.04), put('mirror_standing', -2.5, -4.9, 60),
    ],
    rear: { floor: 'wood_planks', props: [put('rail_clothes', -1.2, -6.9), put('cardboard_stack', -2.5, -7)] },
  })
  shop('repair', 'Phone and shoe repairs', {
    w: 4.8, d: 6, split: 4.2, floor: 'terrazzo', left: 'paint_white', right: 'paint_mustard', back: 'paint_mustard', ceiling: 'ceiling_tile', skirting: 'plastic_black', lamps: { at: [[-0.8, -1.3], [0.9, -1.3], [0, -3]], color: '#f4f6f8', power: 1.5 },
    way: { x: 1.8, prop: 'doorway_strips' },
    pictures: [['right', 1.2, 1.3, 'poster_cracked', 0.7, 1.05, 'plastic_black'], ['right', 2.2, 1.3, 'poster_phone', 0.7, 1.05, 'plastic_black'], ['right', 3.4, 1.6, 'poster_certificate', 0.4, 0.4]],
    parts: [box('plastic_black', [3, 0.96, 0.5], [-0.8, 0, -2.4], { tile: 0.8 }), box('plastic_yellow', [3.04, 0.1, 0.52], [-0.8, 0.76, -2.4], { tile: 0.6 }), box('laminate_oak', [3.1, 0.04, 0.6], [-0.8, 0.96, -2.4], { tile: 0.8 }), shelf('metal_brushed', 1.5, [-2.3, 1.6, -1.3], 90, each(range(0, 5), i => each([-0.05, 0.05], k => box(['leather_brown', 'leather_black', 'suede'][i % 3], [0.07, 0.08, 0.22], [-0.56 + i * 0.28 + k, 0.04, 0.12], { taper: [0.8, 0.5] }))))],
    props: [put('pegboard_tools', -1.1, -4.18, 0, 1.15), put('bench_repair', -1.1, -3.8), put('board_keys', 0.55, -4.18, 0, 1.2), put('shelf_headphones', -2.3, -3.2, 90, 0.4), put('operator', -0.9, -3.15, 0, 0, talks([0.2, 1.5, -1], { move: 'relax' })), put('person_puffer', 0.2, -1.6, 190, 0, stands([-0.8, 1.2, -3], { action: 'hold', mood: 'sad' })), put('till', 0.35, -2.4, 180, 1), put('bags_repair', -0.2, -2.4, 0, 1), put('shelf_gadgets', 2.1, -1.8, -90, 0, { scale: 0.8 }), put('basket', 2, -0.7)],
    rear: { props: [put('crate_stack', 1.7, -5.5), put('shelf_files', 0.3, -5.75)] },
  })
  shop('lettings', 'Letting agent', {
    w: 4.8, d: 6.4, split: 4.6, floor: 'carpet_office', left: 'paint_white', right: 'paint_duck', back: 'paint_white', ceiling: 'ceiling_tile', skirting: 'enamel_white', lamps: { at: [[-1, -1.4], [1, -1.4], [-1, -3.4], [1, -3.4]], color: '#f4f6f8' },
    way: { x: 1.75, prop: 'door_staff', w: 0.98 },
    pictures: [['left', 1.6, 1.2, 'board_homes', 1.7, 1.28, 'plastic_white'], ['left', 3.6, 1.2, 'poster_moving', 0.8, 1.2, 'plastic_white'], ['right', 2.2, 1.2, 'board_homes', 1.5, 1.13, 'plastic_white'], ['back', -0.7, 1.4, 'poster_map', 1.5, 1.13, 'wood_oak'], ['back', 0.6, 1.6, 'poster_certificate', 0.4, 0.4]],
    props: [put('desk_office', -1.1, -3, 180), put('chair_office', -1.1, -3.65), put('person_suit', -1.1, -3.65, 0, 0, { play: { move: 'sit', action: 'talk', mood: 'happy', look: [-1.1, 1.3, -1.9] } }), each([-1.5, -0.7], x => put('chair_cushioned', x, -2.05, 180)), put('person_tshirt', -1.5, -2.05, 180, 0, { play: { move: 'sit', action: 'nod', mood: 'happy' } }), put('person_casual', -0.7, -2.05, 180, 0, { play: { move: 'sit', action: 'think' } }), put('desk_office', 1.3, -3.2, 180), put('chair_office', 1.3, -3.8, 20), put('rack_leaflets', 2, -0.9, -90), put('water_cooler', 0.3, -4.35), put('plant_monstera', -2, -4.2), put('cabinet_filing', 0.75, -4.25)],
    rear: { floor: 'carpet_office', props: [put('photocopier', 1.6, -6), put('shelf_files', 0.3, -6.15)] },
  })

  // ---- The shop on the corner, which has everything and is open until late. Six metres on one street and four on the other,
  // with its door across the corner between them
  {
    const c = 1.6, high = 3.36, x1 = 3.72, x0 = -3.8, zb = -5.7, d = 7.6, cut = [x1 - c, -c], shelves = { room: 'shop' }, when = 'always', size = (y, t, up) => [
      panel(t, [x1 - c - x0, -zb], [(x0 + x1 - c) / 2, y, up ? zb : 0], { turn: [up ? 90 : -90, 0, 0], tile: 1, shadow: false }), panel(t, [c, -zb - c], [x1 - c / 2, y, up ? zb : -c], { turn: [up ? 90 : -90, 0, 0], tile: 1, shadow: false }), box(t, [c * Math.SQRT2, 0.005, c * Math.SQRT2], [cut[0], y - 0.003, cut[1]], { turn: [0, 45, 0], tile: 1, shadow: false }),
    ]
    places.shop_corner = seen('Corner shop', 'shop', [1.9, 1.8, -1.5], [-0.9, 1.35, -5], {
      fov: 82, lamps: [[-2, -1.8], [1.2, -2.4], [-0.6, -4.4]].map(([x, z]) => ({ at: [x, 2.8, z], color: '#f4f6f8', power: 1.5, reach: 3.2, when, ...shelves })).concat([{ at: [0.4, 2.4, -6.6], color: '#fdf5d9', power: 1, reach: 2.4, when, room: 'back' }, { at: [3.8, 2, 0.6], color: '#f4f6f8', power: 0.9, reach: 2, when: 'dark' }]),
      parts: flat([
        alone(), flat([
          size(0.01, 'lino_check'), size(high, 'ceiling_tile', true), panel('paint_cream', [-zb, high], [x0, 0, zb / 2], { turn: [0, 90, 0], tile: 1 }), { shape: 'wall', texture: 'paint_cream', size: [x1 - x0, high], at: [(x0 + x1) / 2, 0, zb], holes: [[0.4, 0, 1, 2.18]], thick: 0.12, reveal: 'paint_white', tile: 1 },
          each([[-2.4, -1.6], [-0.2, -1.6], [-2.4, -4], [-0.2, -4], [2, -3.6]], ([x, z]) => [box('plastic_white', [1.3, 0.06, 0.2], [x, high - 0.07, z]), panel('light_panel', [1.2, 0.12], [x, high - 0.075, z], { turn: [90, 0, 0], when, shadow: false })]),
          // Above the till and beside the door, everything that has been stuck up over the years
          [['poster_top_up', 2.5, 1.5], ['poster_lucky', 3.1, 1.5], ['board_notices', 1.7, 1.5]].map(([t, x, y]) => [box('plastic_white', [t === 'board_notices' ? 0.8 : 0.5, 0.62, 0.02], [x, y - 0.02, zb + 0.03]), panel(t, t === 'board_notices' ? [0.76, 0.58] : [0.4, 0.6], [x, y, zb + 0.045])]), panel('poster_savings', [0.5, 0.75], [x0 + 0.02, 1.8, -0.9], { turn: [0, 90, 0] }),
          // A stripe in the colours of the shop, and this week's offers over the shelves
          box('plastic_red', [x1 - x0, 0.34, 0.03], [(x0 + x1) / 2, high - 0.5, zb + 0.02], { tile: 0.8 }), box('plastic_yellow', [x1 - x0, 0.07, 0.034], [(x0 + x1) / 2, high - 0.58, zb + 0.02], { tile: 0.8 }), box('plastic_red', [0.03, 0.34, -zb], [x0 + 0.02, high - 0.5, zb / 2], { tile: 0.8 }), box('plastic_yellow', [0.034, 0.07, -zb], [x0 + 0.02, high - 0.58, zb / 2], { tile: 0.8 }),
          [['poster_two_for_one', -2.9], ['poster_beans', -0.5], ['poster_lollies', -1.7]].map(([t, x]) => [box('plastic_white', [0.6, 0.88, 0.02], [x, 1.62, zb + 0.03]), panel(t, [0.54, 0.81], [x, 1.655, zb + 0.045])]), [['poster_half_price', -5.35], ['poster_coffee', -1.35]].map(([t, z]) => panel(t, [0.56, 0.84], [x0 + 0.02, 1.7, z], { turn: [0, 90, 0] })),
        ]).map(p => ({ ...p, ...shelves })),
        flat([panel('concrete', [x1 - x0, d + zb - 0.1], [(x0 + x1) / 2, 0.01, zb - 0.12], { turn: [-90, 0, 0], tile: 1 }), panel('paint_white', [x1 - x0, high], [(x0 + x1) / 2, 0, -d], { tile: 1 }), panel('paint_white', [x1 - x0, d + zb], [(x0 + x1) / 2, high, -d], { turn: [90, 0, 0] })]).map(p => ({ ...p, room: 'back' })),
      ]),
      props: flat([
        put('shop_front_corner', -0.88, 0), put('shop_front_corner_side', x1 + 0.08, -c - 2, 90), put('shop_front_corner_door', x1 - c / 2 + 0.04, -c / 2 + 0.04, 45),
        [
          put('counter_shop', 2.55, -3.9, -90), put('shopkeeper', 3.25, -3.9, -90, 0, talks([1, 1.5, -3])), put('person_puffer', 1.2, -3.4, 90, 0, talks([3.2, 1.5, -3.9], { action: 'hold' })), put('fridge_drinks', -3.4, -4.9, 90), put('chiller_open', -3.45, -3.6, 90), put('chiller_open', -3.45, -2.3, 90), put('shelf_crisps', -1.5, -5.35), put('shelf_pantry', -1.4, -2.6), put('shelf_chocolate', -1.4, -3.05, 180), put('rack_magazines', -2.6, -0.75, 180), put('freezer_chest', 0.1, -0.85),
          put('rack_leaflets', 1.5, -5.4), put('basket_stack', 1.1, -1), put('doorway_beads', 0.4, zb - 0.06), put('cat_ginger', -0.2, -1.9, 120, 0, { play: { move: 'sit_idle' } }), put('shopper_basket', -2.3, -3.9, -90, 0, stands([-3.4, 1.2, -3.6], { action: 'hold_left' })), put('bags_corner', 2.45, -3.1, -90, 1.0),
        ].map(p => ({ ...p, ...shelves })),
        [put('roll_cage', 1.2, -6.9), put('crate_stack', 0.2, -7.1), put('cardboard_stack', -1.2, -7)].map(p => ({ ...p, room: 'back' })),
        // Out on the pavement
        each([['crate_apples_gala', -3.2], ['crate_lemons', -2.5], ['crate_onions_red', -1.8], ['crate_potatoes', -1.1]], ([k, x]) => [put('crate_metal', x, 0.62, 0, 0, { scale: 0.75 }), put(k, x, 0.62, 4, 0.48)]), put('poster_stand', 4.6, 0.6, 50),
      ]),
    })
  }
}
