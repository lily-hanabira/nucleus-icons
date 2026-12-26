// What a shop for computers is made of: the boxes parts are sold in, which open and have a bay for what belongs in them, games,
// shelves, glass cabinets, a wall of screens, and the counters where things are built, tried and mended
import { readFileSync } from 'node:fs'
import { range } from '../pixels.mjs'
import { ball, box, each, panel, tube } from '../prop-lib.mjs'
import { build } from '../../scripts/lib/mesh.js'
import { add, axes, sub, through } from '../../scripts/lib/bones.js'
import { put, thin } from './computers.mjs'
import { CARD, GAMES, PRODUCTS } from './products.mjs'

const surfaces = JSON.parse(readFileSync(new URL('../../src/textures/surfaces.json', import.meta.url), 'utf8')), fits = Object.fromEntries(Object.entries(surfaces).map(([name, s]) => [name, s.fit]))
const flat = list => [list].flat(9).filter(Boolean), T = 0.0025, plain = { shadow: false, tile: 0.4 }, glass = (w, h, at, extra) => panel('window_clear', [w, h], at, { double: true, shadow: false, tile: 1, ...extra })
// How far something goes each way, once it is turned
const extent = (parts, turn) => {
  const points = build(parts, fits).flatMap(t => t.p).map(p => through(axes(...turn), p)), ends = f => [0, 1, 2].map(k => points.reduce((m, p) => f(m, p[k]), f === Math.min ? Infinity : -Infinity)), low = ends(Math.min), high = ends(Math.max)
  return { mid: low.map((v, k) => (v + high[k]) / 2), size: low.map((v, k) => high[k] - v) }
}

export function retail({ kind, prop, rigged, props }) {
  kind('retail')
  // What does not fit is told all at once, at the end
  const sold = {}, faults = []
  for (const [name, { size: [w, h, d], way, style, holds, slots = 1, lay, turned = 0, beside, ...p }] of Object.entries(PRODUCTS)) {
    const card = CARD[style](p), inner = style === 'dark' ? 'case_black' : 'paper', side = `box_side_${name}`, front = `box_front_${name}`, back = `box_back_${name}`, book = way === 'book'
    const turn = lay ?? (beside || /^(drive_(nvme|ssd|hdd)|processor_66)/.test(name) ? [90, 0, 0] : [0, turned, 0]), things = holds.map(([what]) => ({ what, ...extent(props[what].parts, turn), sits: props[what].sits })), size = things[0].size.map((v, k) => Math.max(...things.map(t => t.size[k]))), foam = book ? d - T * 2 - size[2] - 0.003 : 0.012
    if (size[0] > w - T * 2 || size[1] > h - T || foam < 0.002 || (!book && size[2] > d - T * 2)) faults.push(`box_${name}: what goes in it is ${size.map(v => v.toFixed(3)).join(' x ')}`)
    const wall = (dims, at, faces) => box(inner, dims, at, { ...plain, shadow: true, faces }), deep = book ? d - T : d, z = book ? -T / 2 : 0, flap = book ? h : h - T
    const shell = [
      wall([w, h, T], [0, 0, -d / 2 + T / 2], { back }), each([-1, 1], s => wall([T, flap, deep], [s * (w / 2 - T / 2), 0, z], { [s < 0 ? 'left' : 'right']: side })), wall([w - T, T, deep], [0, 0, z], { bottom: card }),
      book ? [wall([w - T, T, deep], [0, h - T, z], { top: card }), box(style === 'dark' ? 'rubber' : 'paper', [w - T * 2, h - T * 2, foam], [0, T, -d / 2 + T + foam / 2], { ...plain, tile: 0.2 })] : [wall([w, flap, T], [0, 0, d / 2 - T / 2], { front }), box('rubber', [w - T * 2, foam, d - T * 2], [0, T, 0], { ...plain, tile: 0.2 })],
    ]
    const half = w > 0.5, lid = (dims, at, faces, bone) => ({ ...wall(dims, at, faces), bone })
    const lids = book ? [lid([w, h, T], [0, 0, d / 2 - T / 2], { front, back: `box_inside_${['dark', 'noughties', 'nineties'].includes(style) ? 'dark' : 'light'}${things[0].sits.type === 'goods' ? '_goods' : ''}` }, 'lid')] : half ? [lid([w, T, d / 2], [0, h - T, -d / 4], { top: card }, 'lid'), lid([w, T, d / 2], [0, h - T, d / 4], { top: card }, 'flap')] : [lid([w, T, d], [0, h - T, 0], { top: card }, 'lid')]
    const hinges = book ? { lid: { at: [-w / 2, 0, d / 2 - T], axis: 'yaw', turn: -152 } } : { lid: { at: [0, h - T, -d / 2], axis: 'pitch', turn: -118 }, ...(half && { flap: { at: [0, h - T, d / 2], axis: 'pitch', turn: 118 } }) }
    const riser = beside && things[0].size[2] < size[2] - 0.004 && box(style === 'dark' ? 'rubber' : 'paper', [things[0].size[0] + 0.014, things[0].size[1] + 0.014, size[2] - things[0].size[2] - 0.002], [-w * 0.28, h / 2 - things[0].size[1] / 2 - 0.007, -d / 2 + T + foam + (size[2] - things[0].size[2]) / 2 - 0.001], { ...plain, tile: 0.2 })
    rigged(`box_${name}`, { kind: 'hinged', hinges }, flat([shell, riser, lids]))
    // Side by side with the small one to the left and raised to the front, or one above the other
    const spots = beside ? things.map((t, i) => [w * (i ? 0.19 : -0.28), h / 2, d / 2 - T - 0.0015 - t.size[2] / 2]) : holds.map((_, i) => [0, book ? h * ((i + 1) / (holds.length + 1) + (holds.length > 1 ? (i - 0.5) * 0.1 : 0)) : T + foam + size[1] / 2, book ? d / 2 - T - 0.0015 - size[2] / 2 : 0])
    const seats = things.map(({ mid, sits }, i) => add(sub(spots[i], mid), through(axes(...turn), sits.at ?? [0, 0, 0]))), [at, next] = seats, lies = turn.some(Boolean) && { turn }
    Object.assign(props[`box_${name}`], {
      kilos: +(0.03 + (w * h + h * d + w * d) * 1.1).toFixed(3), grips: 0.4, holds,
      bays: beside ? things.map(({ sits: { type } }, i) => ({ type, at: seats[i], ...lies })) : [{ type: things[0].sits.type, ...(things[0].sits.is && { only: things[0].sits.is }), at, ...lies, ...(slots > 1 && { count: slots, step: [0, 0, 0.02] }), ...(next && { count: 2, step: sub(next, at) }) }],
    })
    // Shut and on a shelf, it is no more than a block with print on it
    sold[`box_${name}`] = { w, h, d, parts: [box(card, [w, h, d], [0, 0, 0], { tile: 0.4, faces: { front, back, left: side, right: side } })] }
  }
  for (const name of Object.keys(GAMES)) {
    const size = [0.19, 0.24, 0.04]
    prop(`game_${name}`, box('plastic_black', size, [0, 0, 0], { tile: 0.4, faces: { front: `game_front_${name}`, back: 'box_inside_dark', left: `game_side_${name}`, right: `game_side_${name}` } }))
    Object.assign(props[`game_${name}`], { kilos: 0.35, grips: 0.4 })
    sold[`game_${name}`] = { w: size[0], h: size[1], d: size[2], parts: props[`game_${name}`].parts }
  }
  const loose = name => props[name].parts.map(({ bone, ...p }) => p), ticket = (name, w, at, turn = [0, 0, 0]) => put(panel(`ticket_${name}`, [w, w / 2], [0, 0, 0], { shadow: false, double: true }), at, turn)
  for (const name of ['9', '19', '39', '89', '499', '999', '149', '329', '799', '1899', 'sold_out', 'sale', 'written']) {
    prop(`ticket_stand_${name}`, box('plastic_clear', [0.12, 0.004, 0.05], [0, 0, 0], thin), ticket(name, 0.12, [0, 0.003, 0.004], [-14, 0, 0]))
    Object.assign(props[`ticket_stand_${name}`], { kilos: 0.05, grips: 0.5 })
  }

  // ---- Shelves. Each row is the height of its board and what stands on it from the left, as [what, how many side by side, how many
  // on top of each other, its ticket]. What is left of the width goes between them
  // A can or a pack with no box round it takes the room that it has
  const stock = what => {
    if (!sold[what]) {
      const { mid, size: [w, h, d] } = extent(props[what].parts, [0, 0, 0])
      sold[what] = { w, h, d, parts: put(loose(what), [-mid[0], 0, -mid[2]]) }
    }
    return sold[what]
  }
  const shelf = (name, { w = 1.2, d = 0.4, high = 2, tone = 'case_silver', post = 'case_black', back = 'plastic_white', sign }, rows) => prop(name,
    box(back, [w, high - 0.1, 0.02], [0, 0.1, 0.01], { tile: 0.6 }), box(post, [w + 0.04, 0.1, d], [0, 0, d / 2], { tile: 0.4 }), each([-1, 1], s => box(post, [0.025, high, d], [s * (w / 2 + 0.012), 0, d / 2], { tile: 0.4 })), box(post, [w + 0.05, 0.03, d], [0, high, d / 2], { tile: 0.4 }),
    sign && [box('plastic_white', [w + 0.05, 0.2, 0.03], [0, high + 0.03, d - 0.015], { tile: 0.5, faces: { front: `sign_aisle_${sign}` } })],
    rows.map(([y, list], row) => {
      const total = list.reduce((sum, [what, n]) => sum + stock(what).w * n, 0), count = list.reduce((sum, [, n]) => sum + n, 0), gap = (w - total) / (count + 1)
      if (gap < 0.002) faults.push(`${name}: ${list.map(l => l[0]).join(', ')} is ${total.toFixed(2)} wide`)
      const tall = Math.max(...list.map(([what, , stack = 1]) => stock(what).h * stack)), room = (rows[row + 1]?.[0] ?? high + 0.022) - y - 0.022
      if (tall > room) faults.push(`${name}: the row at ${y} needs ${tall.toFixed(2)} and has ${room.toFixed(2)}`)
      let x = -w / 2 + gap
      return [y > 0.12 && box(tone, [w, 0.022, d], [0, y - 0.022, d / 2], { tile: 0.5 }), list.map(([what, n, stack = 1, price]) => {
        const { w: wide, h, d: deep, parts } = stock(what), from = x
        x += (wide + gap) * n
        return [range(0, n).map(i => range(0, stack).map(k => put(parts, [from + wide / 2 + i * (wide + gap), y + k * h, d - 0.025 - deep / 2 - ((i * 7 + k * 5) % 3) * 0.006], [0, ((i * 5 + k * 3) % 4) - 1.5, 0]))), price && ticket(price, 0.09, [from + (x - gap - from) / 2, y - 0.046, d + 0.003])]
      })]
    }))
  const b = (name, ...more) => [`box_${name}`, ...more], g = name => [`game_${name}`, 1]
  // No two neighbours are the same for long: each board has three or four things on it, and the next board other ones
  shelf('shelf_graphics', { sign: 'graphics', high: 2.06 }, [
    [0.1, [b('graphics_flagship', 1, 1, '1899'), b('graphics_gaming', 1, 1, '799'), b('graphics_single', 1, 1, '149')]], [0.4, [b('graphics_red', 1, 1, '799'), b('graphics_gaming', 1, 1, '799'), b('graphics_pink', 1, 1, '499')]], [0.68, [b('graphics_white', 1, 1, '499'), b('graphics_pink', 1, 1, 'sold_out'), b('graphics_blower', 1, 1, '1899')]],
    [0.96, [b('graphics_single', 2, 1, '149'), b('graphics_silver', 2, 1, '89')]], [1.2, [b('graphics_blower', 1, 1, '1899'), b('graphics_white', 1, 1, '499'), b('graphics_red', 1, 1, 'sale')]], [1.49, [b('graphics_flagship', 1, 1, 'sold_out'), b('graphics_silver', 1, 1, '89'), b('graphics_gaming', 1, 1, '799')]], [1.8, [b('graphics_pink', 1), b('graphics_single', 1), b('graphics_red', 1)]],
  ])
  shelf('shelf_parts', { sign: 'parts' }, [
    [0.1, [b('psu_750', 2, 2, '149'), b('psu_550', 2, 2, '89'), b('psu_1000', 1, 2, '329')]], [0.44, [b('motherboard_gaming', 2, 1, '329'), b('motherboard_white', 2, 1, '329')]], [0.86, [b('cooler_tower', 1, 1, '89'), b('cooler_white', 1, 1, '89'), b('processor_six', 1, 1, '149'), b('processor', 3, 1, '499')]],
    [1.13, [b('processor', 2, 1, '499'), b('memory_white', 2, 1, '329'), b('processor_six', 2, 1, '149')]], [1.34, [b('memory_gaming', 2, 2, '149'), b('memory_white', 1, 2, '329'), b('memory_gaming', 1, 2), b('memory_white', 2, 2)]], [1.66, [b('card_audio', 1, 1, '149'), b('card_flash', 1, 1, '329'), b('card_network', 1, 1, '39'), b('card_audio', 1, 1, 'sale')]],
  ])
  shelf('shelf_storage', { sign: 'parts' }, [
    [0.1, [b('drive_hdd_35', 2, 1, '39'), b('drive_hdd_4tb', 3, 1, '89'), b('drive_external', 2, 1, '89')]], [0.38, [b('drive_dvd', 2, 1, '39'), b('drive_external', 3, 1, '89'), b('card_network', 1, 1, '39')]], [0.66, [b('drive_ssd_25', 3, 1, '89'), b('drive_ssd_4tb', 3, 1, '329'), b('drive_nvme', 3, 1, '149')]],
    [0.88, [b('drive_nvme_1tb', 4, 1, '89'), b('drive_nvme', 3, 1, '149'), b('drive_ssd_4tb', 2, 1, '329')]], [1.09, [b('drive_ssd_25', 2, 1, '89'), b('drive_external', 3, 1, '89'), b('drive_nvme_1tb', 4, 1, 'sale')]], [1.3, [b('memory_white', 3, 2, '329'), b('memory_gaming', 3, 2, '149')]], [1.62, [b('router_gaming', 1, 1, '329'), b('card_network', 2, 1, '39'), b('drive_dvd', 1)]],
  ])
  shelf('shelf_gaming', { sign: 'gaming', high: 2.06 }, [
    [0.1, [b('wheel_racing', 2, 1, '329'), b('joystick_flight', 1, 1, '149')]], [0.48, [b('joystick_flight', 2, 1, '149'), b('headset_gaming', 2, 1, '89')]], [0.84, [b('gamepad_black', 1, 2, '39'), b('gamepad_white', 2, 2, '39'), b('gamepad_red', 2, 2, '39')]],
    [1.2, [b('keyboard_gaming', 1, 1, '149'), b('keyboard_compact', 1, 1, '89'), b('gamepad_red', 1, 1, '39')]], [1.43, [b('headset_gaming', 2, 1, '89'), b('microphone_desk', 1, 1, '89'), b('headphones_studio', 1, 1, '149')]], [1.75, [b('gamepad_white', 1), b('keyboard_compact', 1), b('gamepad_black', 2)]],
  ])
  shelf('shelf_desk', { sign: 'desk', d: 0.56, high: 2.06 }, [
    [0.1, [b('printer_inkjet', 1, 1, '89'), b('speakers_black', 1, 1, '89'), b('microphone_desk', 1, 1, '89')]], [0.56, [b('headphones_studio', 2, 1, '149'), b('headset_gaming', 1, 1, '89'), b('microphone_desk', 2, 1, '89')]], [0.88, [b('keyboard_gaming', 1, 1, '149'), b('keyboard_compact', 1, 1, '89'), b('drive_external', 1, 1, '89')]],
    [1.12, [b('tablet_drawing', 2, 1, '149'), b('webcam_ball', 2, 1, '19')]], [1.43, [['duster_air', 5, 1, '9'], ['wipes_screen', 3, 1, '9'], ['spray_screen', 4, 1, '9'], b('drive_external', 1, 1)]], [1.7, [b('router_gaming', 2, 1, '329'), ['duster_air', 2], ['wipes_screen', 2]]],
  ])
  shelf('shelf_laptops', { sign: 'laptops', high: 2.1 }, [
    [0.1, [b('laptop_gaming', 1, 1, '1899'), b('laptop_netbook_blue', 1, 1, '149'), b('laptop_media', 1, 1, '329')]], [0.48, [b('laptop_media', 1, 1, '329'), b('laptop_slim_coral', 1, 1, '999'), b('laptop_studio', 1, 1, '1899')]], [0.85, [b('laptop_slim_silver', 2, 1, '999'), b('laptop_slim_coral', 1, 1, '999')]],
    [1.16, [b('laptop_netbook_pink', 1, 1, '149'), b('laptop_netbook_blue', 1, 1, '149'), b('laptop_netbook_pink', 1, 1, '149')]], [1.44, [b('laptop_studio', 1, 1, '1899'), b('laptop_slim_silver', 1, 1, '999'), b('laptop_gaming', 1, 1, 'sold_out')]], [1.82, [b('laptop_slim_coral', 1), b('laptop_netbook_blue', 1), b('laptop_slim_silver', 1)]],
  ])
  shelf('shelf_cases', { w: 1.5, d: 0.5, high: 2.1, sign: 'parts' }, [[0.1, [b('tower_gaming', 1, 1, '149'), b('tower_gaming_white', 1, 1, '149')]], [0.78, [b('monitor_gaming_27', 2, 1, '499')]], [1.46, [b('tower_gaming_white', 1, 1, '149'), b('tower_window', 1, 1, '89')]]])
  const old = { tone: 'wood_pine', post: 'wood_pine', back: 'pegboard_tools' }
  shelf('shelf_parts_old', { ...old, high: 2.04 }, [
    [0.1, [b('psu_300', 3, 2, 'written'), b('speakers_beige', 1, 1, '39'), b('card_modem', 1, 1, 'sale')]], [0.41, [b('motherboard_green', 2, 1, 'written'), b('keyboard_beige', 1, 1, '19')]], [0.81, [b('processor_900', 1, 1, '89'), b('processor_500', 2, 1, 'sale'), b('processor_66', 2, 1, 'written'), b('cooler_stock', 2, 1, '19')]],
    [1.01, [b('processor_2300', 1, 1, '149'), b('processor_dual', 2, 1, '149'), b('cooler_stock', 2, 1, '19'), b('memory_green', 1)]], [1.2, [['floppy_pack_10', 4, 1, '9'], b('memory_green', 2, 1, '39'), b('processor_900', 1, 1, '89'), ['cdr_pack_10', 1]]], [1.4, [b('card_modem', 2, 1, '39'), b('card_network', 1, 1, '39'), b('drive_hdd_80gb', 2, 1, '89'), b('drive_hdd_35', 1, 1, '89')]],
    [1.68, [b('drive_dvd', 2, 1), b('memory_green', 2, 2, '39'), b('trackball', 2, 1, '39')]],
  ])
  shelf('shelf_graphics_old', { ...old, high: 2.16 }, [
    [0.1, [b('graphics_2d', 1, 1, 'sale'), b('graphics_accelerator', 2, 1, '89'), b('graphics_2d', 1, 1, 'sale')]], [0.46, [b('graphics_accelerator', 1, 1, '89'), b('graphics_passive', 2, 1, '39'), b('graphics_2d', 1, 1, 'sale')]], [0.82, [b('graphics_robot', 2, 1, '149'), b('joystick_classic', 1, 1, '39'), b('gamepad_grey', 1, 2, '19')]],
    [1.12, [b('graphics_accelerator', 1, 1, '89'), b('graphics_robot', 1, 1, '149'), b('graphics_2d', 1, 1, 'sale'), b('graphics_passive', 1, 1, '39')]], [1.47, [b('graphics_passive', 2, 1, '39'), b('card_modem', 1, 1, '39'), b('joystick_classic', 2, 1, '39')]], [1.8, [b('graphics_robot', 1), b('graphics_passive', 1), b('graphics_accelerator', 1), b('graphics_2d', 1)]],
  ])
  shelf('shelf_desk_old', { ...old, d: 0.56, high: 2.2 }, [
    [0.1, [b('printer_inkjet', 1, 1, '89'), b('monitor_lcd_15', 1, 1, '329'), b('joystick_classic', 1, 1, '39')]], [0.56, [b('keyboard_beige', 2, 1, '19')]], [0.81, [b('joystick_classic', 2, 1, '39'), b('gamepad_grey', 2, 2, '19'), b('speakers_beige', 1, 1, '39')]],
    [1.1, [b('webcam_ball', 3, 1, '19'), b('trackball', 2, 1, '39'), b('speakers_beige', 1, 1, '39'), ['spray_screen', 2]]], [1.38, [['floppy_pack_10', 5, 2, '9'], ['duster_air', 4, 1, '9'], ['wipes_screen', 3, 1, '9']]], [1.64, [b('laptop_office', 2, 1, '999'), b('speakers_beige', 1, 1)]],
  ])
  const games = Object.keys(GAMES)
  shelf('shelf_games', { ...old, sign: 'gaming' }, range(0, 6).map(k => [0.14 + k * 0.3, range(0, 5).map(i => [...g(games[(i * 3 + k * 5) % 8]), 1, i === 2 && (k % 2 ? '39' : 'sale')])]))

  // ---- Behind glass, as they cost more than the shop. It is lit from above and locked
  const cabinet = (name, items) => {
    prop(name,
      box('case_black', [1.3, 0.5, 0.5], [0, 0, 0], { tile: 0.4 }), box('case_black', [1.3, 0.1, 0.5], [0, 2, 0], { tile: 0.4 }), each([-1, 1], s => each([-1, 1], k => box('case_black', [0.03, 1.5, 0.03], [s * 0.635, 0.5, k * 0.235], { tile: 0.4 }))), box('plastic_white', [1.24, 1.5, 0.01], [0, 0.5, -0.24], { tile: 0.6 }),
      glass(0.62, 1.5, [-0.315, 0.5, 0.246]), glass(0.62, 1.5, [0.315, 0.5, 0.25]), each([-1, 1], s => glass(0.46, 1.5, [s * 0.645, 0.5, 0], { turn: [0, 90, 0] })), box('light_panel', [1.2, 0.012, 0.06], [0, 1.988, 0.16], { tile: 0.4, when: 'shop' }), box('chrome', [0.03, 0.06, 0.016], [0.03, 1.2, 0.257], thin), box('plastic_black', [0.006, 0.014, 0.002], [0.03, 1.22, 0.266], thin),
      each([0.97, 1.46], y => box('case_glass', [1.24, 0.008, 0.46], [0, y, 0], { shadow: false })),
      items.map(([what, x, y, price]) => [
        box('case_black', [0.16, 0.06, 0.1], [x, y, -0.02], { tile: 0.3, taper: [0.8, 0.5] }), put(loose(what), [x + (what.startsWith('graphics') ? -0.03 : 0), y + 0.055, -0.01], [-8, 14, 0]), ticket(price, 0.1, [x, y + 0.002, 0.15], [-20, 0, 0]),
      ]))
    Object.assign(props[name], { kilos: 95, lamps: [{ at: [0, 1.85, 0.3], color: '#eef4ff', power: 0.8, reach: 0.9, when: 'shop' }] })
  }
  cabinet('cabinet_graphics', [['graphics_flagship', -0.32, 0.5, '1899'], ['graphics_gaming', 0.32, 0.5, '799'], ['graphics_white', -0.34, 0.978, '329'], ['graphics_blower', 0.3, 0.978, '1899'], ['graphics_single', -0.4, 1.468, '149'], ['motherboard_gaming', 0.04, 1.468, '329'], ['card_audio', 0.44, 1.468, '149']])
  cabinet('cabinet_rare', [['graphics_red', -0.32, 0.5, '799'], ['motherboard_white', 0.36, 0.5, '329'], ['headphones_studio', -0.42, 0.978, '149'], ['joystick_flight', 0.02, 0.978, '149'], ['microphone_desk', 0.42, 0.978, '89'], ['graphics_pink', -0.32, 1.468, '499'], ['gamepad_red', 0.16, 1.468, '39'], ['webcam_bar', 0.46, 1.468, '89']])

  // A tray of chips out of their boxes, for those who know what they want
  prop('tray_processors', box('case_black', [0.42, 0.025, 0.28], [0, 0, 0], { tile: 0.3 }), box('rubber', [0.4, 0.004, 0.26], [0, 0.023, 0], { tile: 0.2 }), ['66', '500', '900', '2300', 'dual', 'six'].map((name, i) => [put(loose(`processor_${name}`), [-0.13 + (i % 3) * 0.13, 0.027, i > 2 ? 0.065 : -0.06], [0, 0, 0]), box('paper', [0.05, 0.001, 0.016], [-0.13 + (i % 3) * 0.13, 0.027, i > 2 ? 0.11 : -0.016], { shadow: false })]), glass(0.42, 0.28, [0, 0.04, 0.14], { turn: [-90, 0, 0] }))
  Object.assign(props.tray_processors, { kilos: 0.9, grips: 0.5 })

  // ---- Nine screens in a frame with one picture across them, which is one target to draw on
  const [vw, vh] = [2.64, 1.485], low = 0.5
  prop('video_wall', box('case_black', [vw + 0.08, vh + 0.08, 0.1], [0, low - 0.04, 0.05], { tile: 0.4 }), panel('desktop_game', [vw, vh], [0, low, 0.103], { shadow: false }), each([-1, 0, 1, 2], i => box('plastic_black', [0.012, vh, 0.006], [-vw / 2 + ((i + 1) * vw) / 3, low, 0.105], thin)), each([0, 1, 2, 3], i => box('plastic_black', [vw, 0.012, 0.006], [0, low + (i * vh) / 3 - 0.006, 0.105], thin)), each([-1, 1], s => box('case_black', [0.08, low, 0.08], [s * 0.9, 0, 0.05], { tile: 0.4 })))
  Object.assign(props.video_wall, { kilos: 210, draws: 900, screens: [{ name: 'screen', texture: 'desktop_game', size: [1920, 1080], off: 'screen_off_lcd' }], dark: { desktop_game: 'screen_off_lcd' }, ports: [{ type: 'power_ac', role: 'in', plug: 'iec_c13', volts: [100, 240], at: [1.2, 0.5, 0], facing: 'back' }, { type: 'data_digital_display', role: 'in', plug: 'hdmi', at: [-1.2, 0.5, 0], facing: 'back' }], lamps: [{ at: [0, 1.3, 1.2], color: '#bfe0ff', power: 0.7, reach: 2 }] })

  // ---- Counters and benches, at 0.9 m, for what is put on them in a place
  const top = (w, d, texture, extra) => box(texture, [w, 0.04, d], [0, 0.86, 0], { tile: 0.9, ...extra }), over = (name, w, h, y, z = 0) => [each([-1, 1], s => tube('case_black', 0.018, y, [s * (w / 2 - 0.06), 0.9, z], { sides: 8, tile: 0.4 })), box('case_black', [w, h, 0.05], [0, 0.9 + y, z], { tile: 0.4, faces: { front: `sign_${name}`, back: `sign_${name}` } })]
  prop('counter_build', box('plastic_white', [2.4, 0.78, 0.66], [0, 0.08, 0], { tile: 0.8 }), box('plastic_black', [2.3, 0.08, 0.58], [0, 0, 0], plain), top(2.5, 0.8, 'laminate_oak'), box('light_strip_lit', [2.4, 0.015, 0.01], [0, 0.83, 0.335], { shadow: false, when: 'shop' }), over('build_a_pc', 1.9, 0.475, 1.0, -0.3), put(panel('mat_bench', [0.9, 0.5], [0, -0.25, 0], { shadow: false }), [-0.6, 0.902, 0], [-90, 0, 0]),
    // The parts one picks from, in a row
    [['graphics_gaming', 0.16, 0.12, -82], ['memory_gaming', 0.46, 0.2, -90], ['drive_nvme', 0.46, 0.05, 0], ['processor', 0.64, 0.14, 0], ['cooler_tower', 0.86, 0.02, 0], ['psu_750', 1.1, 0.02, 0]].map(([name, x, z, pitch]) => put(loose(name), [x, pitch ? 0.907 : 0.901, z], [pitch, 0, 0])))
  Object.assign(props.counter_build, { kilos: 120 })
  prop('desk_demo', box('case_black', [1.7, 0.1, 0.6], [0, 0, -0.05], plain), each([-1, 1], s => box('case_black', [0.06, 0.8, 0.66], [s * 0.8, 0.06, 0], { tile: 0.4 })), box('case_black', [1.6, 0.5, 0.03], [0, 0.36, -0.3], { tile: 0.4 }), top(1.8, 0.76, 'case_black', { tile: 0.4 }), box('light_strip_lit', [1.78, 0.012, 0.008], [0, 0.874, 0.382], { shadow: false, when: 'shop' }), over('play_now', 1.8, 0.3, 1.1, -0.34))
  Object.assign(props.desk_demo, { kilos: 68 })
  prop('table_show', top(2.2, 0.9, 'laminate_oak'), each([-1, 1], s => box('plastic_white', [0.06, 0.86, 0.8], [s * 0.98, 0, 0], { tile: 0.8 })), box('plastic_white', [1.9, 0.2, 0.06], [0, 0.66, 0], { tile: 0.8 }), box('light_strip_lit', [2.16, 0.012, 0.006], [0, 0.872, 0.452], { shadow: false, when: 'shop' }))
  Object.assign(props.table_show, { kilos: 46 })
  const driver = (texture, long, at, turn) => put([tube(texture, 0.011, 0.085, [0, 0, 0], { sides: 7, ...thin }), tube('chrome', 0.003, long, [0, 0.085, 0], { sides: 5, ...thin })], at, turn)
  prop('bench_computers', top(1.9, 0.8, 'wood_pine'), each([-1, 1], s => each([-1, 1], k => box('wood_pine', [0.07, 0.86, 0.07], [s * 0.88, 0, k * 0.34]))), box('wood_pine', [1.76, 0.03, 0.6], [0, 0.3, 0], { tile: 0.8 }), put(panel('mat_bench', [1.1, 0.6], [0, -0.3, 0], { shadow: false }), [-0.2, 0.902, 0.02], [-90, 0, 0]),
    // A lamp with a joint in it, a soldering iron in its spring, drivers, and a tray of screws
    tube('iron_cast', 0.07, 0.02, [0.8, 0.9, -0.28], { sides: 12, tile: 0.2 }), tube('chrome', 0.008, 0.42, [0.8, 0.91, -0.28], { sides: 6, turn: [0, 0, 14], ...thin }), tube('chrome', 0.008, 0.4, [0.7, 1.31, -0.28], { sides: 6, turn: [34, 0, 58], ...thin }), tube('plastic_red', 0.035, 0.09, [0.38, 1.44, -0.09], { top: 0.075, sides: 10, turn: [180, 0, 0], tile: 0.2, double: true, open: 'top' }), ball('light_bulb', 0.028, [0.38, 1.36, -0.09], { sides: 7, rings: 4, when: 'shop' }),
    box('plastic_black', [0.1, 0.03, 0.14], [0.62, 0.9, 0.04], thin), put([tube('chrome', 0.016, 0.1, [0, 0, 0], { sides: 8, ...thin }), tube('plastic_blue', 0.011, 0.12, [0, 0.08, 0], { sides: 7, ...thin })], [0.62, 0.93, 0.02], [52, 0, 0]), driver('plastic_red', 0.1, [0.44, 0.912, 0.3], [90, 60, 0]), driver('plastic_yellow', 0.07, [0.5, 0.912, 0.24], [90, 40, 0]), driver('plastic_blue', 0.13, [0.4, 0.912, 0.34], [90, 74, 0]),
    box('plastic_white', [0.16, 0.012, 0.1], [0.78, 0.9, 0.26], thin), range(0, 14).map(i => box('chrome', [0.006, 0.004, 0.006], [0.72 + ((i * 5) % 12) * 0.011, 0.912, 0.225 + ((i * 7) % 9) * 0.009], thin)),
    // Below it waits what nobody came back for
    [['psu_300', -0.6, 0], ['drive_dvd_beige', -0.3, 14], ['psu_300', 0.05, 40], ['drive_hdd_35', 0.32, -20], ['drive_hdd_35', 0.55, 8]].map(([name, x, a]) => put(loose(name), [x, 0.331, 0.02], [0, a, 0])))
  Object.assign(props.bench_computers, { kilos: 58, lamps: [{ at: [0.38, 1.3, -0.05], color: '#ffe9c0', power: 0.5, reach: 0.6, when: 'shop' }] })

  // ---- A wire basket on legs, and what did not sell
  const jumble = [['game_rally', -0.24, 0.5, 0.1, [70, 20, 0]], ['game_kesh', 0.2, 0.5, -0.1, [80, -40, 10]], ['game_harvest', -0.1, 0.56, -0.14, [64, 80, 0]], ['game_orbital', 0.24, 0.57, 0.12, [74, 130, 0]], ['game_deep', 0.0, 0.6, 0.06, [62, -20, 14]], ['game_rally', -0.28, 0.6, -0.1, [80, 200, 0]]]
  prop('bin_bargain', each([-1, 1], s => each([-1, 1], k => box('case_steel', [0.025, 0.9, 0.025], [s * 0.44, 0, k * 0.29], { tile: 0.3 }))), box('wood_pine', [0.86, 0.02, 0.56], [0, 0.38, 0], { tile: 0.7 }), range(0, 5).map(i => [each([-1, 1], k => box('case_steel', [0.88, 0.006, 0.006], [0, 0.46 + i * 0.1, k * 0.29], thin)), each([-1, 1], s => box('case_steel', [0.006, 0.006, 0.58], [s * 0.44, 0.46 + i * 0.1, 0], thin))]), range(1, 9).map(i => each([-1, 1], k => box('case_steel', [0.005, 0.48, 0.005], [-0.44 + i * 0.098, 0.4, k * 0.29], thin))),
    each([-1, 1], s => box('case_steel', [0.02, 0.6, 0.02], [s * 0.3, 0.86, -0.29], { tile: 0.3 })), box('plastic_yellow', [0.7, 0.35, 0.02], [0, 1.3, -0.28], { tile: 0.4, faces: { front: 'sign_bargains' } }), range(0, 9).map(i => box('paper', [0.2, 0.1, 0.16], [-0.3 + (i % 5) * 0.15, 0.4 + (i % 2) * 0.03, i > 4 ? 0.16 : -0.14], { tile: 0.3, turn: [i * 4, i * 33, 0] })),
    jumble.map(([name, x, y, z, turn]) => put(loose(name), [x, y, z], turn)), ['mouse_beige', 'mouse_beige', 'mouse_gaming'].map((name, i) => put(loose(name), [[0.06, 0.63, 0.2], [-0.33, 0.66, 0.16], [0.3, 0.66, -0.2]][i], [14, i * 100, 12])), ['cable_cat5_grey_3m', 'cable_cat5_beige_3m'].map((name, i) => put(loose(name), [i ? 0.14 : -0.16, 0.65, i ? 0 : 0.2], [12, 0, -8])), put(loose('cdr_pack_10'), [0.34, 0.6, 0.02], [0, 70, 24]))
  Object.assign(props.bin_bargain, { kilos: 26 })
  // A sign that hangs over an aisle, and one for a wall
  for (const name of ['graphics', 'parts', 'screens', 'gaming', 'laptops', 'desk']) {
    prop(`sign_hanging_${name}`, box('plastic_white', [1.8, 0.3, 0.04], [0, 0, 0], { tile: 0.5, faces: { front: `sign_aisle_${name}`, back: `sign_aisle_${name}` } }), each([-0.75, 0.75], x => box('chrome', [0.006, 0.7, 0.006], [x, 0.3, 0], thin)))
    Object.assign(props[`sign_hanging_${name}`], { kilos: 3 })
  }
  // What is seen of a box of each kind when it stands with others in a heap on the floor
  prop('stack_boxes', [['box_tower_gaming', 0, 0, 0, 0], ['box_tower_gaming_white', 0.02, 0.59, 0, 4], ['box_monitor_gaming_27', 0.7, 0, 0.02, -5], ['box_wheel_racing', 0.6, 0.56, 0, 10], ['box_speakers_black', 0.72, 0.9, 0.02, -8], ['box_graphics_gaming', 0.06, 1.18, 0.02, -6]].map(([name, x, y, z, a]) => put(sold[name].parts, [x, y, z], [0, a, 0])))
  prop('stack_boxes_old', [['box_tower_beige', 0, 0, 0, 0], ['box_tower_beige', -0.02, 0.53, 0.01, -3], ['box_tower_window', 0.62, 0, 0.02, 6], ['box_monitor_lcd_15', 0.6, 0.56, 0, -10], ['box_speakers_beige', 0.56, 0.98, 0.01, 4], ['box_drive_dvd', 0.02, 1.06, 0, 8]].map(([name, x, y, z, a]) => put(sold[name].parts, [x, y, z], [0, a, 0])))
  for (const name of ['stack_boxes', 'stack_boxes_old']) Object.assign(props[name], { kilos: 24 })
  if (faults.length) throw new Error(faults.join('\n'))
}
