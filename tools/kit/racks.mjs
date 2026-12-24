// Cabinets and what goes in them. A cabinet has a bay for each unit, a server takes one or more of those and has bays of its
// own for drives. Units are nineteen inches wide and 44.45 mm high, and all that sits in one has its ears at the same depth
import { range } from '../pixels.mjs'
import { box } from '../prop-lib.mjs'

const UNIT = 0.04445, FRONT = 0.36
const ears = (units, z, texture = 'metal_plate_dark') => [-0.232, 0.232].map(x => box(texture, [0.024, UNIT * units - 0.002, 0.003], [x, 0.001, z - 0.003]))
const light = (x, y, z, texture = 'lamp_turn_on') => box(texture, [0.004, 0.004, 0.002], [x, y, z], { shadow: false, tile: 0.1 })
const unit = (takes, z) => ({ type: 'rack_unit', takes, at: [0, 0, z] })

function cabinet(units) {
  const high = units * UNIT, low = 0.08, all = high + low * 2
  const parts = [
    [0, all - 0.04].map(y => box('metal_plate_dark', [0.6, 0.04, 0.9], [0, y, 0], { tile: 0.6 })), [-0.295, 0.295].map(x => box('metal_plate_dark', [0.01, all - 0.08, 0.82], [x, 0.04, 0], { tile: 0.6 })),
    [-1, 1].flatMap(x => [-1, 1].map(z => box('metal_plate_dark', [0.04, all - 0.08, 0.04], [x * 0.28, 0.04, z * 0.43]))),
    // The rails that the ears are screwed to, at the front and the back
    [-1, 1].flatMap(x => [FRONT - 0.018, -0.34].map(z => box('metal_brushed', [0.03, high, 0.028], [x * 0.246, low, z], { tile: 0.12 }))),
  ]
  return { parts, bays: [{ type: 'rack_unit', count: units, at: [0, low, FRONT], step: [0, UNIT, 0] }] }
}
// The front of it is hollow as far back as the drives go
function server(takes, { type, rows, count, deep, step }) {
  const h = takes * UNIT - 0.002, long = 0.7, z = long / 2, inner = h - 0.004, [w, y] = step, across = count / rows, left = -((across - 1) * w) / 2
  const parts = [
    box('metal_plate_dark', [0.44, h, long - deep], [0, 0.001, -deep / 2], { tile: 0.4, faces: { front: 'vent_grille' } }), [0.001, h - 0.001].map(v => box('metal_plate_dark', [0.44, 0.002, deep], [0, v, z - deep / 2], { tile: 0.4 })), [-0.2185, 0.2185].map(x => box('metal_plate_dark', [0.003, h - 0.004, deep], [x, 0.003, z - deep / 2], { tile: 0.4 })),
    ears(takes, z), light(0.232, h * 0.7, z), light(0.232, h * 0.5, z, 'lamp_turn_on'), [-0.232, 0.232].map(x => box('chrome', [0.006, h * 0.5, 0.012], [x * 1.02, h * 0.15, z + 0.005], { shadow: false })),
  ]
  return { parts, bays: [{ type, count, rows, at: [left, 0.003 + (inner - y * rows) / 2, z - 0.002], step: [w, 0, 0], row: [0, y, 0] }] }
}

export function racks(make, { mains, network, usb }) {
  const dark = { lamp_turn_on: 'lamp_turn' }
  for (const [name, units, kilos] of [['rack_cabinet', 42, 92], ['rack_cabinet_low', 12, 38]]) {
    const { parts, bays } = cabinet(units)
    make(name, parts, { plain: true, kilos, grips: 0.6, bears: units * 18, bays })
  }
  const back = -0.35, behind = { facing: 'back' }, inputs = (x, draws) => ({ draws, dark, ports: [mains([x, 0.022, back], { count: 2, step: [0.045, 0, 0] }), network([-0.06, 0.02, back], { count: 2, step: [0.02, 0, 0], ...behind }), { type: 'data_analogue_display', role: 'out', at: [0.02, 0.02, back], ...behind }, usb([0.07, 0.02, back], { count: 2, step: [0.024, 0, 0], ...behind })] })
  const one = server(1, { type: 'drive_25', count: 12, rows: 2, deep: 0.104, step: [0.0712, 0.0165] }), two = server(2, { type: 'drive_35', count: 12, rows: 3, deep: 0.152, step: [0.1035, 0.0282] })
  make('rack_server', one.parts, { kilos: 13, grips: 0.35, sits: unit(1, 0.35), bays: one.bays, ...inputs(-0.19, 210) })
  make('rack_storage', two.parts, { kilos: 19, grips: 0.35, sits: unit(2, 0.35), bays: two.bays, ...inputs(-0.19, 320) })
  const drive = (w, h, long) => [box('metal_brushed', [w - 0.004, h - 0.003, long], [0, 0.001, 0], { tile: 0.2 }), box('plastic_black', [w - 0.002, h - 0.002, 0.004], [0, 0.0005, long / 2 + 0.002], { tile: 0.1, faces: { front: 'vent_grille' } }), box('plastic_green', [w * 0.12, h * 0.5, 0.003], [-w * 0.36, h * 0.2, long / 2 + 0.005], { shadow: false, tile: 0.1 }), light(w * 0.38, h * 0.45, long / 2 + 0.005)]
  make('drive_disk', drive(0.103, 0.028, 0.142), { plain: true, kilos: 0.7, grips: 0.4, sits: { type: 'drive_35', at: [0, 0, 0.076] } })
  make('drive_solid', drive(0.071, 0.016, 0.094), { plain: true, kilos: 0.1, grips: 0.4, sits: { type: 'drive_25', at: [0, 0, 0.052] } })
  // What goes into the back of a socket comes out at the front of the same one
  make('rack_patch_panel', [box('metal_plate_dark', [0.484, UNIT - 0.002, 0.004], [0, 0.001, 0.048]), box('metal_plate_dark', [0.44, 0.024, 0.04], [0, 0.01, 0.026]), box('paper', [0.42, 0.006, 0.001], [0, 0.034, 0.0525], { tile: 0.1, shadow: false })], {
    kilos: 0.9, grips: 0.35, sits: unit(1, 0.05), inside: range(1, 25).map(n => [`data_network_${n}`, `data_network_${n + 24}`]), ports: [network([-0.2013, 0.02, 0.052], { count: 24, step: [0.0175, 0, 0] }), network([-0.2013, 0.022, 0.006], { count: 24, step: [0.0175, 0, 0], ...behind })],
  })
  // Its sockets face the back, where the leads of everything else are
  make('rack_power', [box('metal_plate_dark', [0.44, UNIT - 0.002, 0.06], [0, 0.001, 0.018]), ears(1, 0.05), box('lamp_tail_on', [0.016, 0.02, 0.004], [0.19, 0.012, 0.05], { shadow: false, tile: 0.1 })], {
    kilos: 1.6, grips: 0.35, sits: unit(1, 0.05), dark: { lamp_tail_on: 'lamp_tail' }, inside: [['power_ac', 'power_ac']], ports: [mains([-0.19, 0.022, -0.012], { fuse: 16, amps: 16 }), { type: 'power_ac', role: 'out', plug: 'iec_c14', volts: 230, amps: 10, at: [-0.13, 0.022, -0.012], count: 8, step: [0.043, 0, 0], ...behind }],
  })
  make('rack_shelf', [box('metal_plate_dark', [0.44, 0.003, 0.4], [0, 0.001, 0]), [-0.2185, 0.2185].map(x => box('metal_plate_dark', [0.003, 0.03, 0.4], [x, 0.004, 0])), ears(1, 0.2)], { plain: true, kilos: 2.6, bears: 25, sits: unit(1, 0.2) })
  make('rack_blank', [box('metal_plate_dark', [0.484, UNIT - 0.002, 0.003], [0, 0.001, 0])], { plain: true, kilos: 0.3, sits: unit(1, 0.0015) })
}
