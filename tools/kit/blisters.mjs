// Goods for a computer shop: flash drives, network cables and blank discs, loose and in what they are sold in. Cases open, and
// a disc comes out of them, so cdr_case and dvdr_case have a bay for one
import { range } from '../pixels.mjs'
import { box, panel, tube, lathe, hull, shift } from '../prop-lib.mjs'
import { put, thin } from './computers.mjs'

const TAU = Math.PI * 2, flat = list => [list].flat(9).filter(Boolean), fine = { tile: 0.1 }
// Turns of cable lying in a heap, with a plug at either end
const coil = (texture, r, wire, n) => range(0, n).map(i => {
  const a = (i * 2.4) % TAU, off = i ? wire * 0.9 : 0
  return lathe(texture, range(0, 7).map(k => [r + ((i % 3) - 1) * wire * 1.7 + Math.cos((k / 6) * TAU) * wire, Math.sin((k / 6) * TAU) * wire]), [Math.cos(a) * off, wire * (1 + Math.floor(i / 3) * 1.7), Math.sin(a) * off], { sides: 18, tile: 0.1, open: 'both', shadow: i === 0 })
})
const plug = (boot, metal) => [box(boot, [0.011, 0.01, 0.02], [0, -0.005, -0.012], { ...fine, taper: [0.9, 0.9] }), box(metal, [0.0116, 0.008, 0.021], [0, -0.004, 0.006], thin), box('contacts_gold', [0.008, 0.0006, 0.006], [0, 0.004, 0.012], thin), box(boot, [0.004, 0.0014, 0.016], [0, -0.0068, 0.004], { ...thin, turn: [8, 0, 0] })]
const cable = (texture, n, { wire = 0.0027, r = 0.045, metal = 'plastic_clear' } = {}) => [coil(texture, r, wire, n), put(plug(texture, metal), [r * 0.3, wire * 2.6, r - wire * 5], [0, 78, 0]), put(plug(texture, metal), [-r * 0.3, wire * 2.6, -r + wire * 6], [0, -78, 0])]

// A card with a blister on it: [wide, high] and then the blister, [wide, high, deep, how far up]
export const packs = held => (name, texture, [w, h], [bw, bh, deep, by], inside, kilos) => held(name, [
  box(texture, [w, h, 0.0012], [0, 0, 0], { faces: { back: 'card_back' } }), inside,
  // A lid with sides that slope, on a rim that is glued down
  panel('blister_clear', [bw + 0.008, bh + 0.008], [0, by - 0.004, 0.001], { shadow: false }), hull('blister_clear', [[0, bw, bh], [deep * 0.8, bw - 0.004, bh - 0.004], [deep, bw - 0.01, bh - 0.01]], { at: [0, by + bh / 2, 0.0013], cut: 0.12, ...thin }),
], { kilos })
// A board with hooks. Each row is how high it hangs, what is on it from the left, and how tall that is
export const hooks = (prop, props) => (name, rows) => prop(name, box('plastic_white', [1.2, 1.7, 0.03], [0, 0.4, 0.015], { tile: 0.6 }), box('case_black', [1.24, 0.12, 0.05], [0, 2.1, 0.025], { tile: 0.4 }), [-0.61, 0.61].map(x => box('case_black', [0.03, 2.22, 0.05], [x, 0, 0.025], { tile: 0.4 })), box('case_black', [1.2, 0.4, 0.04], [0, 0, 0.02], { tile: 0.4 }), rows.map(([y, list, high]) => list.map((item, i) => {
  const x = -0.6 + ((i + 0.5) * 1.2) / list.length
  return [put(tube('chrome', 0.0026, 0.14, [0, 0, 0], { sides: 6, ...thin }), [x, y + high - 0.0075, 0.03], [90, 0, 0]), range(0, (i * 5) % 7 === 3 ? 1 : 2).map(k => put(props[item].parts.map(({ bone, ...p }) => p), [x, y, 0.05 + k * 0.045])), box('paper', [0.06, 0.028, 0.002], [x, y + high + 0.004, 0.032], { shadow: false })]
})))

export function blisters({ kind, prop, rigged, props }) {
  const held = (name, shapes, more) => {
    prop(name, shapes)
    Object.assign(props[name], { grips: 0.4, ...more })
  }
  kind('media')
  // ---- Flash drives. The plug is at the back, and goes into any port of that kind
  const drives = { '128mb': 'plastic_blue', '256mb': 'plastic_green', '512mb': 'plastic_red', '16gb': 'aluminium_silver', '64gb': 'aluminium_graphite', '256gb': 'piano_black' }, isOld = size => size.endsWith('mb')
  const stick = (size, cap) => {
    const body = drives[size], tag = (w, h, y, z) => put(panel(`tag_flash_${size}`, [w, h], [0, -h / 2, 0], { shadow: false }), [0, y, z], [-90, 0, 90]), end = (y, z) => [box('chrome', [0.012, 0.0045, 0.012], [0, y, z], thin), box('plastic_white', [0.0104, 0.0016, 0.0004], [0, y + 0.0006, z - 0.006], thin)]
    if (!isOld(size)) return [box(body, [0.0155, 0.0062, 0.036], [0, 0, 0], fine), box(body, [0.013, 0.005, 0.004], [0, 0.0006, 0.02], fine), tag(0.018, 0.0105, 0.0064, 0.002), end(0.0009, -0.0235)]
    return [hull(body, [[-0.025, 0.016, 0.009, 0, 0.0055], [-0.018, 0.021, 0.011, 0, 0.0055], [0.016, 0.021, 0.011, 0, 0.0055], [0.026, 0.014, 0.008, 0, 0.0055]], { cut: 0.5, ...fine }), tag(0.022, 0.0125, 0.0112, 0), put(lathe('plastic_grey', [[0.003, 0], [0.0045, 0], [0.0045, 0.002], [0.003, 0.002]], [0, 0, 0], { sides: 10, ...thin }), [0, 0.0045, 0.029]), box('lamp_turn', [0.004, 0.0006, 0.002], [0, 0.0106, 0.0165], thin), end(0.0032, -0.03), cap && box('plastic_clear', [0.0165, 0.009, 0.017], [0, 0.001, -0.033], thin)]
  }
  for (const size of Object.keys(drives)) held(`flash_drive_${size}`, stick(size), { kilos: isOld(size) ? 0.018 : 0.009, draws: 0.4, ports: [{ type: 'data_usb', plug: 'usb_a', volts: [4.5, 5.5], facing: 'back', tip: true, at: isOld(size) ? [0, 0.0055, -0.0245] : [0, 0.0031, -0.018] }] })

  // ---- Cards with a blister on them. They hang by the hole at the top, or stand against something
  const pack = packs(held)
  for (const size of Object.keys(drives)) {
    const old = isOld(size)
    pack(`blister_flash_${size}`, `card_flash_${size}`, old ? [0.115, 0.153] : [0.09, 0.12], old ? [0.05, 0.066, 0.018, 0.042] : [0.04, 0.052, 0.012, 0.034], put(stick(size, true), old ? [0, 0.071, 0.002] : [0, 0.062, 0.002], [90, 0, 0]), old ? 0.05 : 0.022)
  }
  // ---- Network cables. In 2003 they came in a bag under a folded card, beige or grey, and now in black under a blister
  for (const tone of ['beige', 'grey']) for (const n of [1, 3]) {
    const own = cable(`plastic_${tone}`, n === 1 ? 4 : 8)
    held(`cable_cat5_${tone}_${n}m`, own, { kilos: 0.015 + n * 0.028 })
    held(`bag_cat5_${tone}_${n}m`, [put(own, [0, 0.062, 0], [90, 0, 0]), box('shrink_wrap', [0.13, 0.155, 0.026], [0, 0, 0.011], { ...thin, taper: [1, 0.25] }), box(`card_cat5_${n}m`, [0.13, 0.085, 0.012], [0, 0.13, 0.011], { faces: { back: 'card_back' } })], { kilos: 0.02 + n * 0.028 })
  }
  for (const n of [1, 3, 5]) {
    const own = cable('plastic_white', 3 + n, { wire: 0.0031, r: 0.04, metal: 'chrome' })
    held(`cable_cat7_${n}m`, own, { kilos: 0.02 + n * 0.042 })
    pack(`blister_cat7_${n}m`, `card_cat7_${n}m`, [0.14, 0.187], [0.118, 0.098, 0.014 + n * 0.0025, 0.038], put(own, [0, 0.086, 0.002], [90, 0, 0]), 0.05 + n * 0.042)
  }

  // ---- Discs, and cases for them. A lid turns on its left edge
  const R = 0.06, top = (texture, w, d, at) => put(panel(texture, [w, d], [0, -d / 2, 0], { shadow: false }), at, [-90, 0, 0]), under = (texture, w, d, at) => put(panel(texture, [w, d], [0, -d / 2, 0], { shadow: false }), at, [90, 0, 0])
  const disc = name => [top(`disc_${name}`, R * 2, R * 2, [0, 0.0013, 0]), under(`disc_${name}_under`, R * 2, R * 2, [0, 0.0001, 0]), lathe('plastic_clear', [[R, 0], [R, 0.0012]], [0, 0, 0], { sides: 28, open: 'both', ...thin })]
  const seatRing = at => [lathe('plastic_grey', [[0.0605, 0], [0.0625, 0.0005], [0.0625, 0]], at, { sides: 28, open: 'both', ...thin }), tube('plastic_white', 0.0072, 0.002, at, { sides: 10, ...thin })]
  const cases = {
    // A jewel case: clear, with the paper in the lid and a tray that is dark
    cdr: {
      w: 0.142, d: 0.125, kilos: 0.085, seat: [0.004, 0.0068, 0], hinge: [-0.067, 0.0052, 0],
      shell: [box('plastic_black', [0.13, 0.0052, 0.121], [0.004, 0.0012, 0], fine), box('plastic_clear', [0.142, 0.0012, 0.125], [0, 0, 0], fine), box('plastic_black', [0.01, 0.0075, 0.118], [-0.065, 0.0012, 0], fine), seatRing([0.004, 0.0064, 0])],
      lid: [box('plastic_clear', [0.142, 0.0012, 0.125], [0, 0.0092, 0], thin), [-1, 1].map(s => box('plastic_clear', [0.142, 0.0078, 0.0012], [0, 0.0014, s * 0.0619], thin)), top('insert_cdr', 0.12, 0.12, [0.008, 0.0107, 0]), under('insert_notes', 0.12, 0.12, [0.008, 0.0089, 0])],
    },
    // One for films: black and taller
    dvdr: {
      w: 0.135, d: 0.19, kilos: 0.1, seat: [0.002, 0.0071, 0.015], hinge: [-0.0672, 0.007, 0],
      shell: [box('plastic_black', [0.135, 0.0066, 0.19], [0, 0, 0], fine), seatRing([0.002, 0.0066, 0.015])],
      lid: [box('plastic_black', [0.135, 0.0022, 0.19], [0, 0.0118, 0], fine), box('plastic_black', [0.0012, 0.0052, 0.19], [0.0669, 0.0068, 0], fine), [-1, 1].map(s => box('plastic_black', [0.134, 0.0052, 0.0012], [0, 0.0068, s * 0.0944], fine)), top('insert_dvdr', 0.13, 0.184, [0.001, 0.0143, 0]), under('insert_notes', 0.11, 0.15, [0, 0.0116, 0])],
    },
  }
  for (const [name, { w, d, kilos, shell, seat, lid, hinge }] of Object.entries(cases)) {
    const rig = { kind: 'hinged', hinges: { lid: { at: hinge, axis: 'roll', turn: 178 } } }, whole = full => flat([shell, full && shift(seat, flat(disc(name))), flat(lid).map(p => ({ ...p, bone: 'lid' }))])
    held(`disc_${name}`, disc(name), { kilos: 0.016, sits: { type: 'disc' } })
    rigged(`${name}_case`, rig, whole())
    Object.assign(props[`${name}_case`], { kilos, grips: 0.35, bays: [{ type: 'disc', at: seat }] })
    rigged(`${name}_single`, rig, whole(true))
    Object.assign(props[`${name}_single`], { kilos: kilos + 0.016, grips: 0.35 })
    // Several in a row under one wrap, with the first to the front
    const slim = name === 'cdr', n = slim ? 10 : 5, deep = slim ? 0.0106 : 0.0145, one = flat([box(slim ? 'plastic_grey' : 'plastic_black', [w, d, deep - 0.0012], [0, 0, 0], fine), slim && box('plastic_black', [w - 0.004, d + 0.0004, 0.004], [0, 0, 0], thin)])
    held(`${name}_pack_${n}`, [range(0, n).map(i => shift([0, 0.001, ((n - 1) / 2 - i) * deep], one)), panel(`insert_${name}`, [w - 0.004, d - 0.004], [0, 0.003, (n * deep) / 2], { shadow: false }), box('shrink_wrap', [w + 0.003, d + 0.003, n * deep + 0.003], [0, 0, 0], thin)], { kilos: (kilos + 0.016) * n })
    // A tub: discs on a spike under a clear lid, with the label round it
    const count = slim ? 50 : 25, tall = count * 0.0013
    held(`${name}_tub_${count}`, [
      tube('plastic_black', 0.067, 0.011, [0, 0, 0], { sides: 28, ...fine }), tube('plastic_black', 0.0068, tall + 0.018, [0, 0.01, 0], { sides: 10, ...fine }), lathe('disc_stack', [[R, 0], [R, tall]], [0, 0.0115, 0], { sides: 28, open: 'both', tile: 0.04 }), shift([0, 0.0115 + tall, 0], flat(disc(name))),
      lathe('plastic_clear', [[0.0645, 0], [0.0645, tall + 0.018], [0.062, tall + 0.022], [0.012, tall + 0.022], [0.01, tall + 0.026], [0, tall + 0.026]], [0, 0.011, 0], { sides: 28, ...thin }), lathe(`wrap_${name}`, [[0.0649, 0], [0.0649, tall * 0.72]], [0, 0.011 + tall * 0.14, 0], { sides: 28, open: 'both', shadow: false }),
    ], { kilos: 0.06 + count * 0.016 })
  }

  // ---- Where a shop has them: a board with hooks, and shelves for what stands up
  const ready = (name, at) => put(props[name].parts.map(({ bone, ...p }) => p), at)
  const board = hooks(prop, props)
  const era = ['128mb', '256mb', '512mb'].map(v => `blister_flash_${v}`), now = ['16gb', '64gb', '256gb'].map(v => `blister_flash_${v}`)
  board('board_flash_cables', [[1.88, [...era, ...era], 0.153], [1.68, [...now, ...now, ...now], 0.12], [1.42, [1, 3, 5, 1, 3, 5].map(n => `blister_cat7_${n}m`), 0.187], [1.14, ['beige_1m', 'grey_1m', 'beige_3m', 'grey_3m', 'beige_1m', 'grey_3m'].map(v => `bag_cat5_${v}`), 0.21], [0.88, [5, 3, 1, 5, 3, 1].map(n => `blister_cat7_${n}m`), 0.187], [0.6, ['grey_1m', 'beige_3m', 'grey_3m', 'beige_1m', 'grey_1m', 'beige_3m'].map(v => `bag_cat5_${v}`), 0.21]])
  // Each row is what, how many side by side, where the first is and how far apart, and how many deep
  const shelf = (y, list) => [box('case_silver', [1.2, 0.024, 0.34], [0, y, 0.19], { tile: 0.5 }), box('paper', [1.16, 0.024, 0.002], [0, y, 0.361], { shadow: false, tile: 0.2 }), list.map(([item, n, x, step, deep = 2]) => range(0, n).map(k => range(0, deep).map(j => ready(item, [x + k * step, y + 0.024, 0.285 - j * 0.14]))))]
  prop('shelf_discs', box('plastic_white', [1.2, 1.9, 0.03], [0, 0.1, 0.015], { tile: 0.6 }), box('case_black', [1.24, 0.1, 0.36], [0, 0, 0.18], { tile: 0.4 }), [-0.61, 0.61].map(x => box('case_black', [0.02, 2, 0.36], [x, 0, 0.18], { tile: 0.4 })), box('case_black', [1.24, 0.12, 0.36], [0, 2, 0.18], { tile: 0.4 }),
    shelf(0.1, [['cdr_tub_50', 8, -0.511, 0.146]]), shelf(0.42, [['dvdr_tub_25', 8, -0.511, 0.146]]), shelf(0.72, [['cdr_pack_10', 4, -0.51, 0.15], ['dvdr_pack_5', 4, 0.09, 0.145]]), shelf(1.05, [['dvdr_tub_25', 4, -0.511, 0.146], ['cdr_tub_50', 4, 0.073, 0.146]]), shelf(1.38, [['dvdr_pack_5', 4, -0.52, 0.145], ['cdr_pack_10', 4, 0.07, 0.15]]), shelf(1.7, [['cdr_pack_10', 8, -0.525, 0.15, 1]]))
}
