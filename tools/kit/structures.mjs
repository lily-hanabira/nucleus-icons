// What buildings are made of: windows that fill a hole in a wall, doors, balconies, the rooms behind them, what hangs on
// the outside, and what stands round the back. Everything that fills a hole stands on the middle of its foot, in line with
// the face of the wall, and goes back into it
import { range } from '../pixels.mjs'
import { box, panel, lathe, tube, ball, each, corners, shift, both } from '../prop-lib.mjs'
import { DOORWAYS } from './fronts.mjs'

// The holes each of them wants, as [width, height]
export const HOLES = {
  window_sash: [1.1, 1.6], window_sash_open: [1.1, 1.6], window_boxed: [1.1, 1.6], window_shutters: [1.1, 1.6], window_casement: [1.5, 1.4], window_office: [2.2, 1.9], window_tall: [0.9, 2.2], window_bay: [1.7, 1.9], window_bathroom: [0.6, 0.8], window_barred: [1.1, 0.9],
  balcony_iron: [1.4, 2.3], balcony_glass: [1.9, 2.3], balcony_washing: [1.4, 2.3], door_front: [1.2, 2.7], door_back: [1.1, 2.2], door_fire: [1.1, 2.2], door_loading: [3, 2.9], door_lobby: [3.4, 2.8], ...DOORWAYS,
}
const add = (parts, extra) => [parts].flat(9).filter(Boolean).map(p => ({ ...p, ...extra }))

export function structures({ kind, prop, props }) {
  kind('building')
  // Another prop as it is, set down and turned
  const put = (name, at, turn = 0) => props[name].parts.map(p => {
    const a = turn / 57.2958, [x, y, z] = p.at
    return { ...p, at: [x * Math.cos(a) + z * Math.sin(a) + at[0], y + at[1], z * Math.cos(a) - x * Math.sin(a) + at[2]], ...((p.turn || turn) && { turn: [p.turn?.[0] ?? 0, (p.turn?.[1] ?? 0) + turn, p.turn?.[2] ?? 0] }) }
  })
  const lit = (name, ...lamps) => { props[name].lamps = lamps }

  // ---- Windows. A frame set back in the wall, glass set back in the frame, a sill to throw off the rain and a lintel above
  const DEEP = -0.12
  const framed = (w, h, texture, { z = DEEP, t = 0.07, d = 0.08, bars = [], rails = [] } = {}) => [
    each([-1, 1], s => box(texture, [t, h, d], [s * (w - t) / 2, 0, z], { tile: 0.6 })), each([0, h - t], y => box(texture, [w - t * 2, t, d], [0, y, z], { tile: 0.6 })),
    bars.map(x => box(texture, [0.035, h - t * 2, d * 0.7], [x, t, z], { tile: 0.6 })), rails.map(y => box(texture, [w - t * 2, 0.04, d * 0.8], [0, y, z], { tile: 0.6 })), panel('window_clear', [w - t * 2, h - t * 2], [0, t, z], { double: true, shadow: false, tile: 1.6 }),
  ]
  const ledge = (w, texture = 'concrete', out = 0.12) => [box(texture, [w + 0.24, 0.07, 0.24 + out], [0, -0.07, (out - 0.24) / 2], { tile: 0.8 }), box(texture, [w + 0.18, 0.04, 0.05], [0, -0.11, 0.03], { tile: 0.8 })]
  const lintel = (w, h, texture = 'concrete') => box(texture, [w + 0.3, 0.2, 0.08], [0, h, 0.02], { tile: 0.8 })
  const sash = () => [framed(1.1, 1.6, 'enamel_white', { bars: [0], rails: [0.78] }), ledge(1.1), lintel(1.1, 1.6)]
  prop('window_sash', sash())
  prop('window_sash_open', framed(1.1, 1.6, 'enamel_white').slice(0, 2), box('enamel_white', [0.035, 0.78, 0.05], [0, 0.78, -0.1]), box('enamel_white', [0.96, 0.05, 0.06], [0, 0.78, -0.1]), box('enamel_white', [0.96, 0.05, 0.05], [0, 0.6, -0.16]), panel('window_clear', [0.96, 0.75], [0, 0.8, -0.1], { double: true, shadow: false, tile: 1.6 }),
    each([-0.36, 0.34], (x, i) => box('curtain_cream', [0.26, 1.46, 0.05], [x, 0.08, -0.24 + i * 0.3], { turn: [i ? -13 : 0, 0, i ? 4 : 0], shadow: false })), ledge(1.1), lintel(1.1, 1.6))
  prop('window_boxed', sash(), box('wood_planks_painted', [1.1, 0.2, 0.22], [0, 0, 0.14], { tile: 0.8 }), box('dirt', [1.02, 0.01, 0.16], [0, 0.195, 0.14], { tile: 0.4 }),
    each(range(0, 8), i => [ball('leaves', 0.09, [-0.45 + i * 0.13, 0.16, 0.14 + (i % 2) * 0.05], { sides: 6, rings: 4, tile: 0.3 }), ball(['plastic_red', 'plastic_white', 'plastic_yellow'][i % 3], 0.04, [-0.45 + i * 0.13, 0.3, 0.17 + (i % 2) * 0.05], { sides: 5, rings: 3 })]))
  prop('window_shutters', sash(), each([-1, 1], s => [box('shutter_louvre', [0.54, 1.6, 0.045], [s * 0.84, 0, 0.05], { fit: 'face' }), each([0.25, 1.3], y => box('iron_cast', [0.1, 0.04, 0.02], [s * 0.6, y, 0.08]))]))
  prop('window_casement', framed(1.5, 1.4, 'wood_oak', { bars: [-0.25, 0.25], rails: [1] }), ledge(1.5), lintel(1.5, 1.4))
  prop('window_office', framed(2.2, 1.9, 'aluminium', { z: -0.2, bars: [-0.36, 0.36], rails: [0.5] }), box('aluminium', [2.3, 0.04, 0.3], [0, -0.04, -0.1], { tile: 0.8 }))
  prop('window_tall', framed(0.9, 2.2, 'enamel_white', { bars: [0], rails: [0.7, 1.4] }), ledge(0.9), lintel(0.9, 2.2), each([0.12, 0.32, 0.52], y => box('iron_wrought', [0.92, 0.025, 0.025], [0, y, 0.06])), each(range(0, 8), i => box('iron_wrought', [0.018, 0.5, 0.018], [-0.42 + i * 0.12, 0.04, 0.06])))
  prop('window_bathroom', framed(0.6, 0.8, 'enamel_white', { rails: [0.52] }).flat(9).slice(0, 5), panel('glass_frosted', [0.48, 0.68], [0, 0.06, DEEP], { double: true, shadow: false }), ledge(0.6))
  prop('window_barred', framed(1.1, 0.9, 'metal_brushed', { bars: [0] }), ledge(1.1), each(range(0, 7), i => tube('iron_cast', 0.012, 0.9, [-0.45 + i * 0.15, 0, 0.02], { sides: 5 })), each([0.2, 0.7], y => box('iron_cast', [1.12, 0.03, 0.012], [0, y, 0.02])))
  // Stands out from the wall, with a roof of its own
  prop('window_bay', box('wood_walnut', [1.9, 0.5, 0.6], [0, -0.1, 0.28], { tile: 1 }), box('wood_walnut', [1.7, 0.3, 0.5], [0, -0.4, 0.22], { taper: [1.1, 1.2], tile: 1 }), box('enamel_white', [2, 0.06, 0.7], [0, 0.4, 0.3]), box('enamel_white', [2, 0.1, 0.7], [0, 1.86, 0.3]), box('roof_slate', [2.06, 0.34, 0.76], [0, 1.96, 0.28], { taper: [0.76, 0.3], tile: 0.8 }),
    shift([0, 0.44, 0.58], add(framed(1.84, 1.44, 'enamel_white', { z: 0, bars: [-0.3, 0.3], rails: [1] }))), each([-1, 1], s => [panel('window_clear', [0.5, 1.4], [s * 0.89, 0.46, 0.3], { turn: [0, s * 90, 0], double: true, shadow: false, tile: 1.6 }), box('enamel_white', [0.06, 1.46, 0.06], [s * 0.89, 0.44, 0.04])]))

  // ---- Balconies, each with the door that leads out to it
  const glazed = (w, h) => [framed(w, h, 'enamel_white', { bars: [0], rails: [0.5] }), lintel(w, h)], slab = (w, deep) => [box('concrete', [w, 0.14, deep], [0, -0.16, deep / 2], { tile: 0.9 }), box('concrete_board', [w - 0.1, 0.02, deep - 0.05], [0, -0.02, deep / 2], { tile: 0.9 })]
  const rails = (w, deep, texture = 'iron_wrought') => [
    box(texture, [w, 0.05, 0.05], [0, 1, deep - 0.05]), box(texture, [w, 0.03, 0.03], [0, 0.08, deep - 0.05]), each(range(1, Math.round(w / 0.16)), i => box(texture, [0.018, 0.92, 0.018], [-w / 2 + i * 0.16, 0.09, deep - 0.05])),
    each([-1, 1], s => [box(texture, [0.05, 0.05, deep], [s * (w / 2 - 0.03), 1, deep / 2]), box(texture, [0.03, 0.03, deep], [s * (w / 2 - 0.03), 0.08, deep / 2]), box(texture, [0.05, 1.05, 0.05], [s * (w / 2 - 0.03), 0, deep - 0.05]), each(range(1, Math.round(deep / 0.16)), i => box(texture, [0.018, 0.92, 0.018], [s * (w / 2 - 0.03), 0.09, i * 0.16]))]),
  ]
  const potted = ([x, y, z], leaves = 'leaves', r = 0.24) => [tube('roof_tiles_red', 0.12, 0.24, [x, y, z], { top: 0.16, sides: 9, tile: 0.5 }), ball(leaves, r, [x, y + 0.2, z], { squash: 1.3, sides: 7, rings: 5, tile: 0.5 })]
  prop('balcony_iron', glazed(1.4, 2.3), slab(2.4, 1.1), rails(2.4, 1.1), each([-0.9, 0.9], x => box('iron_cast', [0.06, 0.4, 0.7], [x, -0.56, 0.36], { taper: [1, 1.3] })), potted([-0.95, 0, 0.75]), potted([0.98, 0, 0.8], 'leaves_dark', 0.18), tube('iron_cast', 0.26, 0.03, [0.3, 0.6, 0.6], { sides: 10 }), tube('iron_cast', 0.02, 0.6, [0.3, 0, 0.6], { sides: 5 }))
  prop('balcony_glass', framed(1.9, 2.3, 'aluminium', { bars: [0] }), slab(3, 1.3), panel('glass', [2.96, 0.95], [0, 0.04, 1.26], { double: true, shadow: false }), each([-1, 1], s => panel('glass', [1.25, 0.95], [s * 1.47, 0.04, 0.63], { turn: [0, 90, 0], double: true, shadow: false })), box('aluminium', [3, 0.05, 0.06], [0, 1, 1.26]), each([-1, 1], s => [box('aluminium', [0.06, 0.05, 1.3], [s * 1.47, 1, 0.65]), box('aluminium', [0.05, 1, 0.05], [s * 1.47, 0, 1.26])]),
    potted([-1.2, 0, 0.95], 'leaves_jungle', 0.3), put('cafe_chair', [0.6, 0, 0.6], -30), box('wood_oak', [0.4, 0.04, 0.4], [1.15, 0.42, 0.85]), tube('iron_cast', 0.02, 0.42, [1.15, 0, 0.85], { sides: 5 }))
  prop('balcony_washing', glazed(1.4, 2.3), slab(2.4, 1.1), box('concrete', [2.4, 0.95, 0.08], [0, 0, 1.06], { tile: 0.9 }), each([-1, 1], s => box('concrete', [0.08, 0.95, 1.1], [s * 1.16, 0, 0.55], { tile: 0.9 })), box('metal_brushed', [2.4, 0.04, 0.12], [0, 0.95, 1.06]),
    each([1.5, 1.62], (y, i) => box('rope_coil', [2.3, 0.01, 0.01], [0, y, 0.5 + i * 0.3])), each([[-0.8, 'linen_natural', 0.5], [-0.2, 'cotton_red', 0.4], [0.35, 'denim', 0.36], [0.85, 'duvet_blue', 0.5]], ([x, cloth, w], i) => panel(cloth, [w, 0.62], [x, 0.88 + (i % 2) * 0.12, 0.5 + (i % 2) * 0.3], { double: true, tile: 0.6 })), box('plastic_blue', [0.5, 0.3, 0.36], [0.7, 0, 0.5]))

  // ---- Doors
  const step = (w, deep = 0.4, high = 0.15) => box('concrete', [w, high, deep], [0, -high, deep / 2 - 0.1], { tile: 0.8 })
  prop('door_front', each([-0.54, 0.54], x => box('enamel_white', [0.12, 2.7, 0.14], [x, 0, -0.1])), each([2.1, 2.62], y => box('enamel_white', [1.2, 0.08, 0.14], [0, y, -0.1])), box('door_green', [0.96, 2.1, 0.06], [0, 0, -0.14]), panel('window_clear', [0.96, 0.44], [0, 2.18, -0.12], { double: true, shadow: false }), box('metal_gold', [0.2, 0.04, 0.02], [0, 1.02, -0.1]), ball('metal_gold', 0.035, [0.36, 0.98, -0.07], { sides: 8, rings: 4 }),
    each([-1, 1], s => box('stone_blocks_sand', [0.24, 2.9, 0.18], [s * 0.74, 0, 0.06], { tile: 0.8 })), box('trim_dentil', [1.9, 0.26, 0.34], [0, 2.86, 0.1]), step(1.5, 0.6), box('broom_bristles', [0.7, 0.02, 0.36], [0, 0, 0.2], { tile: 0.4 }), panel('doorbells', [0.16, 0.3], [0.74, 1.2, 0.155]), box('lantern_glass', [0.12, 0.18, 0.12], [-0.74, 2.2, 0.22], { when: 'dark' }), box('iron_cast', [0.16, 0.04, 0.16], [-0.74, 2.38, 0.22]))
  lit('door_front', { at: [-0.74, 2.2, 0.5], color: '#fbe08a', power: 0.9, reach: 1.3, when: 'dark' })
  const bulkhead = (x, y) => [box('plastic_black', [0.26, 0.16, 0.08], [x, y, 0.04]), box('light_panel', [0.2, 0.1, 0.04], [x, y + 0.03, 0.09], { when: 'dark' })]
  const steel = (texture, sign) => [each([-1, 1], s => box('metal_plate_dark', [0.07, 2.2, 0.12], [s * 0.515, 0, -0.08], { tile: 0.6 })), box('metal_plate_dark', [1.1, 0.07, 0.12], [0, 2.13, -0.08], { tile: 0.6 }), box(texture, [0.96, 2.13, 0.05], [0, 0, -0.1], { tile: 1 }), sign && panel(sign, [0.32, 0.32], [0, 1.4, -0.07]), box('metal_brushed', [0.96, 0.24, 0.01], [0, 0.04, -0.07], { tile: 0.5 })]
  prop('door_back', steel('plastic_green', 'sign_keep_clear'), box('metal_brushed', [0.04, 0.3, 0.05], [0.38, 0.95, -0.06]), step(1.4, 0.7), bulkhead(0, 2.36), box('metal_corrugated', [1.6, 0.05, 0.7], [0, 2.66, 0.34], { turn: [10, 0, 0], tile: 0.6 }), each([-0.7, 0.7], x => box('iron_cast', [0.03, 0.4, 0.5], [x, 2.34, 0.24], { taper: [1, 1.2] })))
  lit('door_back', { at: [0, 2.3, 0.5], color: '#fdf5d9', power: 1.3, reach: 1.6, when: 'dark' })
  const fire = [steel('plastic_grey'), box('plastic_red', [0.8, 0.06, 0.05], [0, 1, -0.06])]
  prop('door_fire', fire, step(1.3), box('sign_fire_exit', [0.5, 0.2, 0.05], [0, 2.3, 0.03], { fit: 'face' }))
  prop('door_loading', each([-1, 1], s => box('iron_cast', [0.14, 2.9, 0.16], [s * 1.43, 0, -0.04], { tile: 0.6 })), box('door_roller', [2.74, 2.6, 0.06], [0, 0, -0.14], { repeat: [1, 1] }), box('metal_plate_dark', [3, 0.34, 0.24], [0, 2.58, -0.02], { tile: 0.8 }), each([-1, 1], s => box('hazard_stripes', [0.1, 1, 0.1], [s * 1.6, 0, 0.1], { along: 'y' })), box('sign_deliveries', [1.1, 0.28, 0.04], [0, 3, 0.03], { fit: 'face' }), bulkhead(1.2, 3.02))
  lit('door_loading', { at: [0, 2.9, 1], color: '#fdf5d9', power: 1.5, reach: 2, when: 'dark' })
  prop('door_lobby', each([-1.66, -0.72, 0.72, 1.66], x => box('aluminium', [0.08, 2.8, 0.1], [x, 0, -0.16], { tile: 0.8 })), each([0, 2.3, 2.72], y => box('aluminium', [3.4, 0.08, 0.1], [0, y, -0.16], { tile: 0.8 })), panel('window_clear', [3.3, 2.7], [0, 0.05, -0.16], { double: true, shadow: false, tile: 2 }), box('aluminium', [0.04, 2.3, 0.06], [0, 0, -0.16]), each([-0.1, 0.1], x => box('chrome', [0.03, 0.9, 0.03], [x, 0.7, -0.08])),
    box('metal_plate_dark', [4.2, 0.12, 1.5], [0, 2.95, 0.7], { tile: 1 }), panel('light_panel', [3.6, 0.5], [0, 2.945, 0.5], { turn: [90, 0, 0], shadow: false, when: 'dark' }), each([-1.9, 1.9], x => tube('chrome', 0.05, 2.95, [x, 0, 1.3], { sides: 10 })), box('broom_bristles', [2.4, 0.015, 1], [0, 0, 0.5], { tile: 0.6 }))
  lit('door_lobby', { at: [0, 2.5, 0.8], color: '#fdf5d9', power: 1.2, reach: 1.8, when: 'dark' })

  // ---- Rooms. Open at the front, where the wall of the building is, with a lamp that lights them and nothing else. The
  // floor is at 0, so a window stands higher up than its room does
  const shell = (w, h, d, { floor, wall, back = wall, ceiling = 'plaster' }) => [
    panel(floor, [w, d], [0, 0, -0.3], { turn: [-90, 0, 0], tile: 1, shadow: false }), panel(ceiling, [w, d], [0, h, -0.3 - d], { turn: [90, 0, 0], tile: 1, shadow: false }), panel(back, [w, h], [0, 0, -0.3 - d], { tile: 1 }), each([-1, 1], s => panel(wall, [d, h], [s * w / 2, 0, -0.3 - d / 2], { turn: [0, s * -90, 0], tile: 1 })),
  ]
  const hung = (w, y0, y1, texture, gap = 0.3) => each([-1, 1], s => box(texture, [gap, y1 - y0, 0.07], [s * (w / 2 - gap / 2), y0, -0.4], { shadow: false }))
  const room = (name, at, { color = '#fbe08a', power = 1.5, reach = 2.2, when = 'home' }, ...parts) => {
    prop(name, parts)
    props[name].parts = props[name].parts.map(p => ({ ...p, room: 'room', ...(/^(lamp_shade|light_|screen_|lantern)/.test(p.texture) && { when }) }))
    lit(name, { at, color, power, reach, when, room: 'room' })
  }
  const ceilingLight = (w, d, x, y, z) => panel('light_panel', [w, d], [x, y - 0.01, z - d], { turn: [90, 0, 0], shadow: false })
  const pale = { color: '#fdf5d9' }, cold = { color: '#eef4ff', power: 1.7, reach: 2.8, when: 'office' }
  room('room_living', [-0.9, 1.8, -2], {}, shell(2.9, 2.7, 2.6, { floor: 'laminate_oak', wall: 'wallpaper_stripe' }), hung(2.2, 0.1, 2.5, 'curtain_red'), put('sofa', [0.1, 0, -2.4]), panel('painting_landscape', [0.8, 0.6], [0, 1.5, -2.88]), put('lamp_floor', [-1.1, 0, -2.5]), box('wood_walnut', [0.9, 0.36, 0.5], [0.2, 0, -1.4], { tile: 0.8 }), potted([1.15, 0, -0.7]))
  room('room_bedroom', [0.2, 2, -1.6], {}, shell(2.9, 2.7, 2.6, { floor: 'carpet_ornate', wall: 'wallpaper_floral' }), hung(2.2, 0.1, 2.5, 'curtain_cream', 0.42), put('bed', [0.5, 0, -1.8]), put('wardrobe', [-1, 0, -2.5]), tube('lamp_shade', 0.2, 0.22, [0.2, 2.2, -1.6], { top: 0.12, sides: 10 }), box('rubber', [0.01, 0.3, 0.01], [0.2, 2.4, -1.6]))
  room('room_kitchen', [0, 2.4, -1.5], { ...pale, power: 1.6 }, shell(2.9, 2.7, 2.6, { floor: 'tile_floor', wall: 'paint_two_tone', back: 'tile_metro' }), put('stove', [-0.9, 0, -2.55]), put('fridge', [1, 0, -2.5]), box('plastic_white', [1.1, 0.86, 0.6], [0.02, 0, -2.58], { faces: { front: 'cupboard' } }), box('laminate_walnut', [1.1, 0.04, 0.62], [0.02, 0.86, -2.57]), box('laminate_oak', [1.2, 0.6, 0.34], [0, 1.6, -2.7], { tile: 0.6 }), put('table_dining', [0, 0, -1.2]), ceilingLight(0.9, 0.2, 0, 2.7, -1.4))
  room('room_study', [0.2, 1.4, -1.3], { power: 1.2 }, shell(2.9, 2.7, 2.6, { floor: 'laminate_walnut', wall: 'paint_white' }), box('blind_venetian', [2.2, 1.1, 0.03], [0, 1.6, -0.38], { shadow: false, tile: 0.6 }), each([-0.9, 0.1], x => put('bookcase', [x, 0, -2.7])), put('desk', [0.6, 0, -1.2], 180), put('lamp_desk', [0.3, 0.75, -1.2]), panel('screen_terminal', [0.4, 0.3], [0.8, 0.95, -1.3]))
  room('room_drawn', [0, 1.6, -0.8], { power: 0.8, reach: 1.2 }, box('rubber', [2.6, 2.7, 0.02], [0, 0, -0.9], { tile: 1 }), box('curtain_cream', [2.4, 2.4, 0.05], [0, 0.1, -0.4], { shadow: false }))
  room('room_office', [0, 2.5, -2], cold, shell(3.5, 2.8, 4, { floor: 'carpet_office', wall: 'paint_white' }), each([-1, 0.9], x => [put('desk', [x, 0, -2.2]), put('chair_office', [x, 0, -2.9]), box('plastic_black', [0.5, 0.32, 0.03], [x, 0.86, -2.3], { faces: { back: 'screen_chart' } }), box('plastic_black', [0.06, 0.12, 0.06], [x, 0.75, -2.3])]), box('plastic_grey', [0.9, 1.3, 0.45], [-1.1, 0, -4], { tile: 0.6 }), panel('screen_chart', [1.1, 0.7], [0.7, 1.3, -4.28]), each([-0.8, 0.8], x => each([-1, -2.8], z => ceilingLight(0.6, 0.6, x, 2.8, z))), potted([1.45, 0, -0.8], 'leaves_jungle', 0.3))
  room('room_meeting', [0, 2.5, -2.2], cold, shell(3.5, 2.8, 4, { floor: 'carpet_office', wall: 'paint_white', back: 'panel_walnut' }), box('wood_walnut', [2.2, 0.06, 1], [0, 0.72, -2.3], { tile: 1 }), box('plastic_black', [0.2, 0.72, 0.5], [0, 0, -2.3]), each([-0.8, 0, 0.8], x => [put('chair_office', [x, 0, -1.5], 180), put('chair_office', [x, 0, -3.1])]), panel('screen_chart', [1.4, 0.8], [0, 1.2, -4.28]), each([-0.8, 0.8], x => ceilingLight(0.6, 1.2, x, 2.8, -1.7)))
  room('room_stairs', [0, 2.5, -1.4], { ...pale, power: 1.1, when: 'dark' }, shell(1.6, 2.9, 2.6, { floor: 'concrete', wall: 'paint_two_tone' }), each(range(0, 9), i => box('concrete', [0.8, 0.17, 0.28], [0.36, i * 0.17, -0.7 - i * 0.24], { tile: 0.8 })), box('iron_wrought', [0.04, 0.04, 2.5], [-0.06, 1.6, -1.6], { turn: [33, 0, 0] }), ceilingLight(0.5, 0.2, 0, 2.9, -1.4))
  // Where people come in: one with a desk to ask at, and one with letter boxes
  room('lobby_office', [0, 3, -2], { ...pale, power: 1.8, reach: 4, when: 'always' }, shell(7.4, 3.3, 6, { floor: 'marble', wall: 'paint_white', back: 'panel_walnut' }), box('marble_dark', [2.8, 1.05, 0.5], [-0.8, 0, -4.2], { tile: 1 }), box('wood_walnut', [3, 0.05, 0.7], [-0.8, 1.05, -4.2], { tile: 1 }), panel('sign_reception', [1.8, 0.45], [-0.8, 2.1, -6.28]), put('computer', [-0.3, 0.78, -4.6], 180),
    each([1.7, 2.9], x => [panel('door_lift', [1, 2.2], [x, 0, -6.28]), box('chrome', [1.16, 0.08, 0.06], [x, 2.2, -6.26]), panel('switch_panel', [0.1, 0.14], [x - 0.6, 1.1, -6.28])]), put('sofa', [-3, 0, -2], 90), put('table_low', [-1.8, 0, -2], 90), each([[3.2, -1], [-3.2, -5.6]], ([x, z]) => potted([x, 0, z], 'leaves_jungle', 0.42)), each([1.4, 2.6], x => box('metal_brushed', [0.9, 0.95, 0.16], [x, 0, -3.2], { tile: 0.6 })),
    panel('carpet_red', [2.2, 2.8], [0, 0.006, -0.5], { turn: [-90, 0, 0] }), each([-2, 0.4, 2.6], x => each([-0.8, -3.2], z => ceilingLight(0.5, 1, x, 3.3, z))))
  props.lobby_office.lamps.push({ at: [0, 3, -5], color: '#fdf5d9', power: 1.5, reach: 3.4, when: 'always', room: 'room' })
  room('lobby_flats', [0, 2.6, -1.9], { ...pale, power: 1.5, reach: 2.6, when: 'always' }, shell(3.6, 2.9, 4.4, { floor: 'tile_encaustic', wall: 'paint_two_tone' }), panel('letter_boxes', [1.2, 0.9], [1.79, 0.9, -1.6], { turn: [0, -90, 0] }), panel('door_lift', [0.95, 2.1], [0.7, 0, -4.68]), each(range(0, 8), i => box('concrete', [0.95, 0.17, 0.28], [-0.9, i * 0.17, -2.4 - i * 0.26], { tile: 0.8 })), put('bench', [-1, 0, -1.2], 90), ceilingLight(0.5, 0.5, 0, 2.9, -1.6))

  // ---- Hung on the outside
  const down = y => [tube('iron_cast', 0.05, 3.2 - y, [0, y, 0.09], { sides: 8, tile: 0.6 }), each([y + 0.3, 2.2], at => box('iron_cast', [0.16, 0.05, 0.1], [0, at, 0.05]))]
  prop('drainpipe', down(0), tube('iron_cast', 0.062, 0.09, [0, 1.5, 0.09], { sides: 8 }))
  prop('drainpipe_foot', down(0.3), tube('iron_cast', 0.05, 0.34, [0, 0.32, 0.09], { turn: [130, 0, 0], sides: 8 }))
  prop('air_conditioner', box('plastic_beige', [0.86, 0.62, 0.34], [0, 0, 0.26], { tile: 0.8 }), panel('fan_housing', [0.52, 0.52], [-0.12, 0.05, 0.435]), panel('vent_grille', [0.2, 0.46], [0.29, 0.08, 0.435]), each([-0.32, 0.32], x => [box('iron_cast', [0.04, 0.04, 0.46], [x, -0.04, 0.22]), box('iron_cast', [0.03, 0.36, 0.03], [x, -0.3, 0.14], { turn: [40, 0, 0] })]), tube('rubber', 0.02, 0.9, [0.46, 0.1, 0.05], { sides: 6 }))
  prop('satellite_dish', lathe('plastic_white', [[0.02, 0], [0.2, 0.04], [0.32, 0.11]], [0, 0.1, 0.3], { turn: [60, 20, 0], open: 'top', double: true, sides: 14 }), box('metal_brushed', [0.04, 0.04, 0.34], [0, 0.1, 0.16]), box('metal_brushed', [0.02, 0.02, 0.36], [0.04, 0.2, 0.46], { turn: [-30, 20, 0] }), box('plastic_black', [0.06, 0.06, 0.08], [0.1, 0.34, 0.6]))
  prop('extractor', box('metal_brushed', [0.6, 0.6, 0.3], [0, 0, 0.15], { tile: 0.6, faces: { front: 'fan_housing' } }), box('metal_brushed', [0.36, 3.6, 0.36], [0, 0.6, 0.22], { tile: 0.6 }), box('metal_brushed', [0.46, 0.08, 0.46], [0, 4.2, 0.22], { tile: 0.6 }), each([1.4, 3], y => box('iron_cast', [0.46, 0.05, 0.42], [0, y, 0.2])))
  prop('meter_box', box('plastic_white', [0.5, 0.7, 0.16], [0, 0, 0.08], { tile: 0.8 }), box('plastic_grey', [0.16, 0.1, 0.02], [0, 0.42, 0.165]), tube('pipes_painted', 0.025, 0.9, [-0.12, -0.9, 0.08], { sides: 6, tile: 0.4 }))
  prop('wall_lamp', bulkhead(0, 0))
  lit('wall_lamp', { at: [0, -0.1, 0.5], color: '#fdf5d9', power: 1.2, reach: 1.7, when: 'dark' })
  // One storey of it. Stack them a storey apart
  prop('fire_escape', box('metal_grate', [3.2, 0.05, 1.1], [0, 0, 0.6], { tile: 0.5 }), each([-1.55, 1.55], x => [box('iron_cast', [0.06, 0.5, 0.06], [x, -0.46, 0.5], { turn: [45, 0, 0] }), box('iron_cast', [0.05, 1.05, 0.05], [x, 0, 1.12])]), each([0.5, 1], y => box('iron_cast', [3.2, 0.04, 0.04], [0, y, 1.12])), each(range(0, 9), i => box('iron_cast', [0.02, 1, 0.02], [-1.4 + i * 0.35, 0, 1.12])), each(range(0, 12), i => box('metal_grate', [0.2, 0.03, 0.5], [-1.2 + i * 0.2, 0.25 + i * 0.27, 0.36], { tile: 0.4 })),
    each([0.1, 0.62], z => box('iron_cast', [4, 0.14, 0.04], [-0.1, 1.6, z], { turn: [0, 0, 53.3], tile: 0.6 })))
  prop('fire_escape_ladder', each([-0.2, 0.2], x => box('iron_cast', [0.04, 2.6, 0.04], [x, 0.7, 0.7])), each(range(0, 9), i => box('iron_cast', [0.4, 0.03, 0.03], [0, 0.85 + i * 0.29, 0.7])))
  // On the roof
  prop('roof_tank', each(corners(0.6, 0.6), ([x, z]) => box('wood_beam_dark', [0.1, 1, 0.1], [x, 0, z])), tube('wood_planks_dark', 0.95, 1.6, [0, 1, 0], { sides: 14, tile: 0.9 }), lathe('roof_felt', [[1.05, 0], [0.04, 0.5]], [0, 2.6, 0], { sides: 14, tile: 0.9 }), each([1.3, 2.2], y => tube('iron_cast', 0.965, 0.04, [0, y, 0], { sides: 14, open: 'both' })))
  prop('roof_plant', box('metal_brushed', [2, 1.2, 1.4], [0, 0.1, 0], { tile: 0.9, faces: { front: 'vent_grille', back: 'vent_grille' } }), each([-0.5, 0.5], x => tube('metal_brushed', 0.4, 0.14, [x, 1.3, 0], { sides: 14, cap: 'fan_housing', tile: 0.8 })), box('metal_brushed', [0.5, 0.5, 2], [1.2, 0.2, 0.9], { tile: 0.6 }))
  prop('roof_stairs', box('brick_brown', [2.4, 2.4, 3], [0, 0, 0], { tile: 1 }), box('roof_felt', [2.6, 0.12, 3.2], [0, 2.4, 0], { tile: 1 }), shift([0, 0.1, 1.64], add(fire)))
  prop('chimney', box('brick_old', [1.2, 1.6, 0.6], [0, 0, 0], { tile: 1 }), box('concrete', [1.3, 0.1, 0.7], [0, 1.6, 0], { tile: 0.8 }), each([-0.35, 0, 0.35], x => tube('roof_tiles_red', 0.11, 0.4, [x, 1.7, 0], { top: 0.09, sides: 8, tile: 0.5, cap: 'soot' })))

  // ---- Round the back
  const commercial = (name, texture, open) => prop(name, box(texture, [1.3, 0.95, 0.9], [0, 0.17, 0], { taper: [1.06, 1.2], tile: 0.9, faces: open ? { top: null } : {} }), box(texture, [1.46, 0.05, 0.1], [0, 1.08, 0.53], { tile: 0.6 }), each([-0.76, 0.76], x => box('metal_brushed', [0.06, 0.05, 0.5], [x, 0.95, 0])), each([-0.42, 0, 0.42], x => box(texture, [0.05, 0.7, 0.04], [x, 0.24, 0.5], { turn: [5, 0, 0], tile: 0.5 })), panel('sticker_waste', [0.34, 0.34], [-0.2, 0.5, 0.535], { turn: [5, 0, 0] }),
    each(corners(0.52, 0.34), ([x, z]) => [tube('rubber', 0.09, 0.06, [x - 0.03, 0.09, z], { turn: [0, 0, -90], sides: 10 }), box('iron_cast', [0.05, 0.1, 0.08], [x, 0.1, z])]),
    open ? [box(texture, [1.44, 0.05, 1], [0, 1.16, -0.58], { turn: [-104, 0, 0], tile: 0.9 }), box('plastic_black', [1.3, 0.02, 0.9], [0, 0.8, 0]), each([[-0.35, 0.1, 0.3], [0.2, -0.1, 0.34], [0.5, 0.16, 0.22]], ([x, z, r]) => ball('plastic_black', r, [x, 0.72, z], { squash: 0.9, sides: 9, rings: 6, tile: 0.4 })), box('cardboard', [0.5, 0.4, 0.06], [-0.1, 0.95, 0.3], { turn: [20, 14, 8], tile: 0.5 })] : box(texture, [1.46, 0.22, 1.14], [0, 1.12, 0], { taper: [0.96, 0.5], tile: 0.9 }))
  commercial('bin_commercial_green', 'plastic_green')
  commercial('bin_commercial_blue', 'plastic_blue')
  commercial('bin_commercial_open', 'plastic_grey', true)
  for (const colour of ['black', 'blue', 'green']) {
    const texture = `plastic_${colour}`
    prop(`bin_wheelie_${colour}`, box(texture, [0.46, 0.92, 0.5], [0, 0.08, 0], { taper: [1.14, 1.2], tile: 0.8 }), box(texture, [0.58, 0.07, 0.68], [0, 1, 0.02], { taper: [0.9, 0.9], tile: 0.6 }), tube('rubber', 0.1, 0.5, [-0.25, 0.1, -0.24], { turn: [0, 0, -90], sides: 10 }), box(texture, [0.46, 0.05, 0.05], [0, 0.96, -0.34]), panel('sticker_waste', [0.2, 0.2], [0, 0.5, 0.285], { turn: [3, 0, 0] }))
  }
  prop('dustbin', tube('metal_corrugated', 0.25, 0.62, [0, 0, 0], { top: 0.29, sides: 14, tile: 0.4 }), lathe('metal_brushed', [[0.31, 0], [0.3, 0.05], [0.1, 0.12], [0, 0.13]], [0.02, 0.62, 0], { turn: [0, 0, 4], sides: 14, tile: 0.4 }), box('iron_cast', [0.14, 0.04, 0.03], [0.02, 0.75, 0]), each([-0.3, 0.3], x => box('iron_cast', [0.03, 0.1, 0.12], [x, 0.4, 0])))
  prop('rubbish_bags', each([[-0.3, 0, 0.28], [0.22, 0.08, 0.32], [-0.02, -0.28, 0.26], [0.5, -0.18, 0.2]], ([x, z, r], i) => [ball('plastic_black', r, [x, 0, z], { squash: 0.86, sides: 10, rings: 6, tile: 0.4, bumps: [[r * 0.6, r, r * 0.5, r, r, r, -0.06, 0.02, -0.04], [-r * 0.7, r * 1.2, 0, r * 0.8, r * 0.7, r, 0.05, 0.03, 0]] }), tube('plastic_black', 0.05, 0.12, [x, r * 1.66, z], { top: 0.09, turn: [i * 14 - 20, 0, i * 9], sides: 6, tile: 0.3 })]))
  prop('cardboard_stack', each(range(0, 6), i => box('cardboard', [0.9 - (i % 3) * 0.12, 0.05, 0.6 - (i % 2) * 0.1], [(i % 2) * 0.05, i * 0.05, 0], { turn: [0, i * 9 - 20, 0], tile: 0.6 })), box('cardboard', [0.44, 0.34, 0.36], [0.06, 0.3, 0.02], { turn: [0, 24, 0], tile: 0.5 }), panel('cardboard', [0.36, 0.2], [0.26, 0.62, 0.04], { turn: [50, 114, 0], double: true, tile: 0.5 }))
  prop('skip', both([box('plastic_yellow', [0.06, 1.1, 2.6], [-0.9, 0.12, 0], { tile: 1 }), box('plastic_yellow', [0.1, 0.08, 3.1], [-0.92, 1.2, 0], { tile: 1 }), box('iron_cast', [0.1, 0.3, 0.14], [-0.98, 0.7, 0])]), box('plastic_yellow', [1.8, 0.06, 2.6], [0, 0.12, 0], { tile: 1 }), each([-1, 1], s => box('plastic_yellow', [1.8, 1.2, 0.06], [0, 0.12, s * 1.36], { turn: [s * 14, 0, 0], tile: 1 })), box('rubble', [1.7, 0.6, 2.4], [0, 0.2, 0], { taper: [0.7, 0.6], tile: 0.8 }),
    each([[-0.3, 0.4, 20], [0.4, -0.5, -40], [0.1, 0.1, 70]], ([x, z, a]) => box('wood_planks_grey', [0.16, 0.05, 1.7], [x, 0.9, z], { turn: [18, a, 0], tile: 0.8 })))
  // Fences run along x, two metres to a piece
  const ends = (texture, h) => each([-1, 1], x => box(texture, [0.1, h, 0.1], [x, 0, 0], { along: 'y' })), backing = each([0.35, 1.4], y => box('wood_pine', [2, 0.09, 0.04], [0, y, -0.04]))
  prop('fence_boards', ends('wood_beam', 1.95), backing, each(range(0, 13), i => box('wood_planks', [0.14, 1.75 + ((i * 5) % 3) * 0.02, 0.022], [-0.92 + i * 0.153, 0.06, 0.02 - (i % 2) * 0.016], { along: 'y', tile: 1 })))
  prop('fence_broken', ends('wood_beam', 1.95), backing, each([0, 1, 2, 4, 5, 8, 9, 11, 12], i => box('wood_planks_grey', [0.14, i === 5 ? 1.1 : 1.75, 0.022], [-0.92 + i * 0.153, i === 8 ? 0 : 0.06, 0.02], { along: 'y', tile: 1, turn: [0, 0, i === 8 ? 7 : 0] })), box('wood_planks_grey', [0.14, 1.7, 0.022], [0.1, 0.02, 0.4], { turn: [-84, 30, 0], along: 'y', tile: 1 }))
  prop('fence_wire', each([-1, 1], x => [tube('metal_brushed', 0.03, 2.2, [x, 0, 0], { sides: 7 }), box('metal_brushed', [0.03, 0.34, 0.03], [x, 2.16, 0.06], { turn: [32, 0, 0] })]), each([0.05, 2.12], y => box('metal_brushed', [2, 0.035, 0.035], [0, y, 0])), panel('mesh_chainlink', [2, 2.1], [0, 0.04, 0], { double: true, tile: 0.8 }), each([2.28, 2.38], (y, i) => box('iron_wrought', [2, 0.012, 0.012], [0, y, 0.06 + i * 0.06])))
  const ajar = { turn: [0, -42, 0] }
  prop('fence_wire_gate', each([-1, 1], x => tube('metal_brushed', 0.04, 2.2, [x, 0, 0], { sides: 7 })), each([0.1, 2], y => box('metal_brushed', [1.5, 0.04, 0.04], [-0.4, y, 0.5], ajar)), panel('mesh_chainlink', [1.5, 1.9], [-0.4, 0.1, 0.5], { ...ajar, double: true, tile: 0.8 }), panel('sign_keep_clear', [0.4, 0.4], [-0.36, 1.1, 0.53], { ...ajar, double: true }))
  prop('wall_yard', box('brick_old', [2, 1.7, 0.22], [0, 0, 0], { tile: 1 }), box('concrete', [2, 0.08, 0.32], [0, 1.7, 0], { tile: 0.8 }))
  prop('railings', box('stone_blocks_sand', [2, 0.3, 0.24], [0, 0, 0], { tile: 1 }), each([0.45, 1.1], y => box('iron_wrought', [2, 0.04, 0.03], [0, y, 0])), each(range(0, 13), i => [box('iron_wrought', [0.025, 0.95, 0.025], [-0.92 + i * 0.153, 0.3, 0]), lathe('iron_wrought', [[0.025, 0], [0, 0.08]], [-0.92 + i * 0.153, 1.25, 0], { sides: 4 })]))
  prop('puddle', tube('puddle', 0.6, 0.004, [0, 0, 0], { sides: 11, tile: 1, stretch: [1.3, 1, 0.8] }))
  prop('bicycle_stand', each([-0.6, 0, 0.6], z => [each([[-0.27, 0.56, 40], [0, 0.65, 0], [0.27, 0.56, -40]], ([x, y, a]) => box('metal_brushed', [0.28, 0.04, 0.04], [x, y, z], { turn: [0, 0, a] })), each([-0.36, 0.36], x => tube('metal_brushed', 0.022, 0.5, [x, 0, z - 0.02], { sides: 6 }))]))
  prop('gas_bottles', each([-0.2, 0.2], x => [tube('plastic_red', 0.17, 1, [x, 0, 0], { sides: 12, tile: 0.7 }), lathe('plastic_red', [[0.17, 0], [0.06, 0.12]], [x, 1, 0], { sides: 12 }), tube('metal_gold', 0.035, 0.12, [x, 1.1, 0], { sides: 7 })]), box('iron_cast', [0.8, 0.03, 0.03], [0, 0.7, 0.18]))

  // ---- What lights a street, in place of things that glow by day
  lit('street_lamp', { at: [0, 3.35, 0], color: '#fbd88a', power: 2.6, reach: 3.2, when: 'dark' })
  props.street_lamp.parts = props.street_lamp.parts.map(p => (p.faces ? { ...p, when: 'dark' } : p))
  lit('shop_front_melfood', ...[-3.6, 0, 3.6].map(x => ({ at: [x, 1.7, 1.4], color: '#eef4ff', power: 0.9, reach: 2, when: 'dark' })))
  lit('bus_stop', { at: [0, 2, 0], color: '#eef4ff', power: 1, reach: 1.4, when: 'dark' })
}
