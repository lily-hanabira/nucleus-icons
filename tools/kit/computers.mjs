// Computers: the parts that go inside one, the cases they go in, whole ones put together out of those, and monitors.
// A motherboard stands on its lower edge with its sockets at the left, as seen through the side of a tower. A card stands on its
// contacts with its bracket at the left. Everything fits by the bays in scripts/lib/ports.js, down to the millimetre
import { range } from '../pixels.mjs'
import { box, panel, tube, ball, hull } from '../prop-lib.mjs'
import { add, angles, axes, inside, through } from '../../scripts/lib/bones.js'
import { PLUGS, portsOf } from '../../scripts/lib/ports.js'
import { BUILDS, spotsOf } from '../../scripts/lib/computers.js'
import { Wiring } from '../../scripts/lib/wiring.js'

export const thin = { shadow: false, tile: 0.1 }
const flat = list => [list].flat(9).filter(Boolean)
// Parts turned about a point and moved there, whatever way they were turned before
export const put = (parts, at, turn = [0, 0, 0]) => flat(parts).map(p => ({ ...p, at: add(at, through(axes(...turn), p.at)), turn: angles(inside(axes(...turn), axes(...(p.turn ?? [0, 0, 0])))) }))
const anywhere = [100, 240], UNLIT = { fan_ring_lit: 'fan_ring_dark', light_strip_lit: 'light_strip_dark', lamp_turn_on: 'lamp_turn', neon_blue: 'plastic_clear', keys_lit: 'keys_beige' }
const inlet = (at, extra) => ({ type: 'power_ac', role: 'in', plug: 'iec_c13', volts: anywhere, at, facing: 'back', ...extra })
export const usb = (at, extra) => ({ type: 'data_usb', plug: 'usb_a', volts: 5, amps: 1.5, at, ...extra })
const vga = (role, at, facing) => ({ type: 'data_analogue_display', role, at, facing })
const digital = (role, plug, at, facing, extra) => ({ type: 'data_digital_display', role, plug, at, facing, ...extra })
const sound = (role, plug, at, facing, extra) => ({ type: 'audio_line', role, plug, at, facing, ...extra })
const lan = (at, facing, extra) => ({ type: 'data_network', at, facing, ...extra })

// The holes of ports, and a shell of metal round those that have one. long says that they lie along y, as on a card
export const hole = ({ plugs: [plug], at: [x, y, z], way }, long) => {
  const { size: [w, h], round } = PLUGS[plug], k = way.findIndex(Boolean), [a, b] = round ? [w * 1.15, w * 1.15] : long ? [h * 1.15, w * 1.08] : [w * 1.08, h * 1.15]
  const slab = (grow, deep) => (k === 0 ? [deep, b + grow, a + grow] : k === 1 ? [a + grow, deep, b + grow] : [a + grow, b + grow, deep]), at = (grow, deep) => [x + way[0] * deep * 0.5, y - (b + grow) / 2 + (k === 1 ? (b + grow) / 2 + way[1] * deep * 0.5 - deep / 2 : 0), z + way[2] * deep * 0.5]
  if (round) return put(tube('plastic_black', w * 0.45, 0.0016, [0, 0, 0], { sides: 8, ...thin }), [x, y, z], k === 0 ? [0, 0, way[0] > 0 ? -90 : 90] : k === 2 ? [way[2] > 0 ? 90 : -90, 0, 0] : [0, 0, 0]).concat(put(tube('chrome', w * 0.62, 0.0008, [0, 0, 0], { sides: 10, ...thin }), [x, y, z], k === 0 ? [0, 0, way[0] > 0 ? -90 : 90] : k === 2 ? [way[2] > 0 ? 90 : -90, 0, 0] : [0, 0, 0]))
  return [box({ vga: 'plastic_blue', dvi: 'plastic_white', db9: 'plastic_beige' }[plug] ?? 'chrome', slab(0.003, 0.0012), at(0.003, 0.0012), thin), box('plastic_black', slab(0, 0.002), at(0, 0.002), thin)]
}

// A fan that faces +z and stands on its lower edge. What is behind it shows between the blades
export const spinning = (d, deep, { tone = 'black', blades = tone, lit, frame = true } = {}) => [
  frame && [panel(`fan_frame_${tone}`, [d, d], [0, 0, deep / 2]), panel(`fan_frame_${tone}`, [d, d], [0, 0, -deep / 2], { turn: [0, 180, 0] }), [0, d - 0.002].map(y => box(`plastic_${tone}`, [d, 0.002, deep], [0, y, 0], { tile: 0.2 })), [-1, 1].map(s => box(`plastic_${tone}`, [0.002, d, deep], [s * (d / 2 - 0.001), 0, 0], { tile: 0.2 }))],
  panel(`fan_blades_${blades}`, [d, d], [0, 0, deep * 0.2], { double: true, shadow: false }), lit && [panel('fan_ring_lit', [d, d], [0, 0, deep / 2 + 0.0006], { shadow: false }), panel('fan_ring_lit', [d, d], [0, 0, -deep / 2 - 0.0006], { turn: [0, 180, 0], shadow: false })],
]
// A sheet of steel with holes cut in it, each [x, y, w, h] from the middle of its foot
const cut = (texture, w, h, holes, at, turn) => ({ shape: 'wall', texture, inner: texture, size: [w, h], holes, thick: 0.002, tile: 0.4, at, ...(turn && { turn }) })

// Glass that bulges toward the viewer, as a tube does, and curves both ways unless it is a flat one
export const bulge = (texture, w, h, [x, y, z], deep, down = deep) => ({ shape: 'sheet', texture, shadow: false, at: [x, y, z], rows: range(0, 9).map(j => range(0, 9).map(i => {
  const u = i / 4 - 1, v = 1 - j / 4
  return [(u * w) / 2, ((v + 1) * h) / 2, deep * (1 - u * u) + down * (1 - v * v) - deep - down]
})) })

// ---- Motherboards are 244 mm wide and 305 mm high. SLOT is where the first card goes, and the others are below it
const PCB = 0.0016, IO = -0.13, SLOT = 0.133, PITCH = 0.02032, CPU = [-0.03, 0.232]
const boardBays = (memory, sticks) => [
  { type: sticks ? 'cpu' : 'cpu_old', at: [...CPU, 0.004], turn: [90, 0, 0] }, { type: 'cooler', at: [...CPU, 0.0085], turn: [0, 90, 90] },
  { type: 'memory', count: memory, at: [0.042, 0.232, 0.006], step: [0.0098, 0, 0], turn: [0, 90, 90] }, { type: 'card', count: 7, at: [IO, SLOT, 0.0045], step: [0, -PITCH, 0], turn: [90, 0, 0] },
  ...(sticks ? [{ type: 'drive_m2', count: sticks, at: [0, 0.1545, 0.005], step: [0, -0.0705, 0], turn: [90, 0, 0] }] : []),
]
// Sockets along the left edge, behind a plate with their holes in it
const sockets = (plate, shroud, ports) => [box(plate, [0.001, 0.158, 0.044], [IO + 0.0005, 0.144, 0.022], { tile: 0.2 }), box(shroud, [0.026, 0.15, 0.034], [-0.108, 0.148, 0.0188], { tile: 0.2 }), Object.values(portsOf({ ports })).map(p => hole(p))]
const slot = (i, texture, long, left = -0.074) => box(texture, [long, 0.0075, 0.0105], [left + long / 2, SLOT - PITCH * i - 0.00375, PCB + 0.00525], { tile: 0.1 })
const cpuSocket = texture => box(texture, [0.05, 0.05, 0.003], [CPU[0], CPU[1] - 0.025, PCB + 0.0015], { faces: { front: 'connector_pins' }, tile: 0.1 })
const sticksOf = (n, texture) => range(0, n).map(i => [box(texture, [0.0065, 0.138, 0.007], [0.042 + i * 0.0098, 0.163, PCB + 0.0035], { tile: 0.1 }), [0.16, 0.299].map(y => box('plastic_white', [0.0066, 0.005, 0.012], [0.042 + i * 0.0098, y, PCB + 0.006], thin))])
const tin = (x, y, r = 0.004, h = 0.011, texture = 'plastic_black') => put([tube(texture, r, h, [0, 0, 0], { sides: 7, ...thin }), tube('case_silver', r * 0.9, 0.0004, [0, h, 0], { sides: 7, ...thin })], [x, y, PCB], [90, 0, 0])
const battery = (x, y) => put(tube('chrome', 0.01, 0.0032, [0, 0, 0], { sides: 12, ...thin }), [x, y, PCB], [90, 0, 0])

const GAMING_IO = [usb([IO, 0.292, 0.012], { count: 6, rows: 3, step: [0, 0, 0.019], row: [0, -0.012, 0], facing: 'left' }), { type: 'data_usb', plug: 'usb_c', volts: 5, amps: 3, at: [IO, 0.254, 0.012], facing: 'left' }, lan([IO, 0.236, 0.018], 'left'), digital('out', 'hdmi', [IO, 0.218, 0.02], 'left'), sound('out', 'jack_3', [IO, 0.198, 0.012], 'left', { count: 2, step: [0, 0, 0.018] }), sound('in', 'jack_3', [IO, 0.182, 0.012], 'left')]
const OLD_IO = [usb([IO, 0.272, 0.012], { count: 2, step: [0, 0, 0.019], facing: 'left' }), lan([IO, 0.254, 0.018], 'left'), { type: 'data_serial', at: [IO, 0.232, 0.021], facing: 'left' }, sound('out', 'jack_3', [IO, 0.166, 0.012], 'left'), sound('in', 'jack_3', [IO, 0.152, 0.012], 'left')]

// ---- Cards. x runs from the bracket, y up from the tips of the contacts, and the cooler is on the front
const LEFT = -0.13
const card = (long, high, texture, slots, { back = texture, bracket = 'chrome' } = {}) => [
  box(texture, [long, high, PCB], [LEFT + 0.003 + long / 2, 0.0075, 0], { tile: 0.12, faces: { back } }), box('contacts_gold', [0.085, 0.0085, PCB], [LEFT + 0.098, 0, 0], { shadow: false }),
  box(bracket, [0.001, 0.12, PITCH * slots - 0.002], [LEFT + 0.0005, 0.004, (PITCH * slots - 0.002) / 2 - 0.0035], { tile: 0.1 }), box(bracket, [0.011, 0.001, PITCH * slots - 0.002], [LEFT - 0.005, 0.1235, (PITCH * slots - 0.002) / 2 - 0.0035], { tile: 0.1 }),
]
const vent = (y, h, z, d) => box('steel_honeycomb', [0.0004, h, d], [LEFT - 0.0004, y, z], { tile: 0.08, ...thin })
const carded = takes => ({ type: 'card', takes, at: [LEFT, 0, 0] })

// ---- Cases. A board hangs on the right hand wall with its sockets at the back, and tower makes the steel round all that
function tower({ w, h, d, steel, skin, front = skin, side = 'closed', floor = 0.012, psu, boardAt }) {
  const X = w / 2, Z = d / 2, board = [X - 0.014, boardAt, -Z + 0.1325], mid = X - 0.014 - 0.022, parts = [
    // Right, top, floor, back with its holes, and the strips that cover the slots nobody uses
    box(skin, [0.002, h, d], [X - 0.001, 0, 0], { tile: 0.4, faces: { left: steel } }), box(steel, [0.002, 0.318, 0.256], [X - 0.0125, boardAt - 0.006, -Z + 0.131], { tile: 0.4 }), box(skin, [w, 0.002, d], [0, h - 0.002, 0], { tile: 0.4, faces: { bottom: steel } }), box(steel, [w, 0.002, d], [0, floor - 0.002, 0], { tile: 0.4 }),
    cut(steel, w, h - floor, [[-mid, boardAt + 0.144 - floor, 0.046, 0.158], [-(X - 0.014 - 0.0625), boardAt - 0.002 - floor, 0.119, 0.1465], ...(psu ? [[0, psu - floor, 0.148, 0.084]] : [])], [0, floor, -Z], [0, 180, 0]),
    range(0, 7).map(i => box('case_steel', [0.116, 0.0185, 0.0008], [X - 0.014 - 0.064, boardAt + SLOT - PITCH * i - 0.0152, -Z + 0.0036], { tile: 0.2, shadow: false })),
    [-1, 1].map(s => [-0.36, 0.36].map(z => box('rubber', [0.022, floor, 0.03], [s * (X - 0.022), 0, z * d]))),
  ]
  if (side === 'closed') parts.push(box(skin, [0.002, h, d], [-X + 0.001, 0, 0], { tile: 0.4 }))
  if (side === 'open') parts.push([0, h - 0.012].map(y => box(steel, [0.002, 0.012, d], [-X + 0.001, y, 0], { tile: 0.4 })), [-1, 1].map(s => box(steel, [0.002, h, 0.012], [-X + 0.001, 0, s * (Z - 0.006)], { tile: 0.4 })))
  if (side === 'glass') parts.push(panel('case_glass', [d - 0.004, h - 0.016], [-X, 0.012, 0], { turn: [0, -90, 0], double: true, shadow: false }), [0.03, h - 0.03].map(y => [-1, 1].map(s => put(tube('chrome', 0.006, 0.004, [0, 0, 0], { sides: 10, ...thin }), [-X, y, s * (Z - 0.02)], [0, 0, 90]))))
  return { parts, front, X, Z, bays: [{ type: 'board', at: board, turn: [0, -90, 0] }, ...(psu ? [{ type: 'psu', at: [0, psu, -Z + 0.002] }] : [])] }
}
// Shelves for 3.5 inch drives on a wall of their own, which is on the far side
const cage = (n, y, z) => [box('case_steel', [0.0015, 0.036 * n + 0.012, 0.14], [0.054, y - 0.036 * (n - 1) - 0.008, z - 0.072], { tile: 0.3 }), range(0, n).map(i => box('case_steel', [0.108, 0.0012, 0.14], [0, y - 0.0016 - i * 0.036, z - 0.072], { tile: 0.3 }))]
// A row of holes along something, as vents
export const slits = (texture, n, size, at, step) => range(0, n).map(i => box(texture, size, at.map((v, k) => v + step[k] * i), thin))

function parts(make, props) {
  const within = { grips: 0.45 }
  // ---- Boards
  make('motherboard_gaming', [
    box('circuit_black', [0.244, 0.305, PCB], [0, 0, PCB / 2], { faces: { front: 'motherboard_black' }, tile: 0.12 }), sockets('case_black', 'plastic_black', GAMING_IO), box('light_strip_lit', [0.003, 0.12, 0.004], [-0.0935, 0.163, 0.034], { shadow: false, fit: 'face' }),
    cpuSocket('case_silver'), sticksOf(4, 'plastic_black'),
    // Coolers on what feeds the processor, on the first drive and on the chipset
    box('cooling_fins_black', [0.03, 0.1, 0.026], [-0.077, 0.182, PCB + 0.013], { tile: 0.05 }), box('cooling_fins_black', [0.088, 0.024, 0.026], [-0.03, 0.277, PCB + 0.013], { tile: 0.05, turn: [0, 0, 0] }), box('case_black', [0.062, 0.052, 0.012], [0.07, 0.04, PCB + 0.006], { tile: 0.2 }), box('light_strip_lit', [0.05, 0.004, 0.002], [0.07, 0.064, PCB + 0.013], { shadow: false }),
    slot(0, 'chrome', 0.09), slot(0, 'plastic_black', 0.087), slot(3, 'chrome', 0.09), slot(3, 'plastic_black', 0.087), slot(2, 'plastic_black', 0.026), slot(5, 'plastic_black', 0.026), slot(6, 'plastic_black', 0.087), box('plastic_black', [0.009, 0.052, 0.013], [0.116, 0.2, PCB + 0.0065], { tile: 0.1 }), box('plastic_black', [0.022, 0.01, 0.012], [-0.085, 0.294, PCB + 0.006], { tile: 0.1 }),
    range(0, 4).map(i => box('plastic_grey', [0.012, 0.015, 0.009], [0.115, 0.085 + i * 0.018, PCB + 0.0045], thin)), range(0, 8).map(i => tin(-0.09 + i * 0.011, 0.171, 0.003, 0.007)), battery(0.026, 0.103),
  ], { ...within, plain: true, kilos: 1.1, draws: 45, dark: UNLIT, sits: { type: 'board', at: [0, 0, 0] }, inside: [['data_usb', 'data_network']], ports: GAMING_IO, bays: boardBays(4, 2) })
  make('motherboard_green', [
    box('circuit_green', [0.244, 0.305, PCB], [0, 0, PCB / 2], { faces: { front: 'motherboard_green' }, tile: 0.12 }), sockets('case_steel', 'case_silver', OLD_IO),
    cpuSocket('plastic_white'), sticksOf(3, 'plastic_black'), slot(0, 'wood_walnut', 0.075, -0.06), range(1, 6).map(i => slot(i, 'plastic_white', 0.085)), slot(6, 'plastic_black', 0.133),
    box('cooling_fins', [0.036, 0.036, 0.011], [0.02, 0.128, PCB + 0.0055], { tile: 0.04 }), box('chip_plain', [0.03, 0.03, 0.002], [0.06, 0.07, PCB + 0.001], { shadow: false }), box('chip_plain', [0.024, 0.024, 0.002], [0.04, 0.02, PCB + 0.001], { shadow: false }),
    range(0, 2).map(i => box('plastic_blue', [0.007, 0.054, 0.009], [0.098 + i * 0.011, 0.09, PCB + 0.0045], thin)), box('plastic_black', [0.007, 0.034, 0.009], [0.109, 0.05, PCB + 0.0045], thin), box('plastic_white', [0.01, 0.052, 0.013], [0.108, 0.2, PCB + 0.0065], { tile: 0.1 }),
    range(0, 7).map(i => tin(-0.083, 0.185 + i * 0.011, 0.0045, 0.016, i % 3 ? 'plastic_black' : 'plastic_blue')), range(0, 5).map(i => tin(-0.065 + i * 0.013, 0.282, 0.0045, 0.016, 'plastic_black')), range(0, 4).map(i => tin(0.09, 0.02 + i * 0.011, 0.003, 0.009)), battery(0.075, 0.12),
  ], { ...within, plain: true, kilos: 0.75, draws: 24, sits: { type: 'board', at: [0, 0, 0] }, inside: [['data_usb', 'data_network'], ['data_usb', 'data_serial']], ports: OLD_IO, bays: boardBays(3) })

  // ---- On the board. These lie or stand on a table, and their bays turn them
  make('processor', [box('circuit_green', [0.0375, 0.0012, 0.0375], [0, 0, 0], { tile: 0.1, faces: { bottom: 'connector_pins' } }), box('case_silver', [0.03, 0.0028, 0.03], [0, 0.0012, 0], { faces: { top: 'processor_lid' }, taper: [0.92, 0.92], tile: 0.1 })], { ...within, plain: true, kilos: 0.04, draws: 95, sits: { type: 'cpu' } })
  // Through the years, as runs says: how many cores it has and how fast they go
  const chip = (name, base, draws, runs, { w = 0.049, lid, kilos = 0.02, old = true } = {}) => make(`processor_${name}`, [box(base, [w, 0.0014, w], [0, 0, 0], { tile: 0.1, faces: { bottom: 'connector_pins', ...(!lid && { top: `processor_${name}` }) } }), lid ? box('case_silver', [lid, 0.0026, lid], [0, 0.0014, 0], { faces: { top: `processor_${name}` }, taper: [0.94, 0.94], tile: 0.1 }) : box(name === '66' ? 'metal_gold' : 'case_silver', name === '66' ? [0.024, 0.0008, 0.024] : [0.013, 0.0009, name === '900' ? 0.01 : 0.013], [0, 0.0014, 0], thin)], { ...within, plain: true, kilos, draws, runs, sits: { type: old ? 'cpu_old' : 'cpu' } })
  chip('66', 'plastic_grey', 6, { cores: 1, mhz: 66 })
  chip('500', 'circuit_green', 18, { cores: 1, mhz: 500 })
  chip('900', 'paint_plum', 46, { cores: 1, mhz: 900 })
  chip('2300', 'circuit_green', 72, { cores: 1, mhz: 2300 }, { w: 0.042, lid: 0.034, kilos: 0.03 })
  chip('dual', 'circuit_green', 65, { cores: 2, mhz: 2400 }, { w: 0.042, lid: 0.034, kilos: 0.03 })
  chip('six', 'circuit_green', 65, { cores: 6, mhz: 4400 }, { w: 0.0395, lid: 0.037, kilos: 0.035, old: false })
  props.processor.runs = { cores: 16, mhz: 5400 }
  const fins = (texture, w, d, from, to) => range(0, 9).map(i => box(texture, [w, 0.0012, d], [0, from + ((to - from) * i) / 9, 0], { tile: 0.1, shadow: i % 3 === 0 }))
  make('cooler_tower', [
    box('metal_copper', [0.04, 0.012, 0.04], [0, 0, 0], { tile: 0.1 }), [-0.045, -0.015, 0.015, 0.045].map(x => [tube('metal_copper', 0.003, 0.142, [x, 0.008, 0], { sides: 6, ...thin }), box('metal_copper', [0.006, 0.006, 0.006], [x, 0.004, 0], thin)]), box('metal_copper', [0.094, 0.005, 0.007], [0, 0.004, 0], thin),
    box('cooling_fins_black', [0.12, 0.108, 0.042], [0, 0.038, 0], { tile: 0.06 }), box('case_black', [0.122, 0.004, 0.044], [0, 0.146, 0], { tile: 0.3 }), box('light_strip_lit', [0.09, 0.001, 0.006], [0, 0.15, 0], { shadow: false }), put(spinning(0.12, 0.024, { lit: true, blades: 'clear' }), [0, 0.03, 0.034]),
  ], { ...within, plain: true, kilos: 0.85, draws: 4, dark: UNLIT, sits: { type: 'cooler' } })
  make('cooler_stock', [box('case_silver', [0.036, 0.006, 0.036], [0, 0, 0], { tile: 0.1 }), box('cooling_fins', [0.066, 0.028, 0.066], [0, 0.006, 0], { tile: 0.045 }), fins('case_silver', 0.068, 0.068, 0.007, 0.034), put(spinning(0.07, 0.015), [0, 0.0425, 0.035], [-90, 0, 0])], { ...within, plain: true, kilos: 0.32, draws: 2, sits: { type: 'cooler' } })
  // What comes in the box: a small one that whines, and a round one for people who do not buy another
  make('cooler_small', [box('cooling_fins_black', [0.05, 0.018, 0.05], [0, 0, 0], { tile: 0.04 }), fins('case_black', 0.051, 0.051, 0.003, 0.016), put(spinning(0.05, 0.01), [0, 0.0235, 0.025], [-90, 0, 0]), box('chrome', [0.006, 0.002, 0.062], [0, 0.0185, 0], thin)], { ...within, plain: true, kilos: 0.12, draws: 1.5, sits: { type: 'cooler' } })
  make('cooler_round', [tube('metal_copper', 0.018, 0.004, [0, 0, 0], { sides: 14, ...thin }), tube('cooling_fins', 0.044, 0.03, [0, 0.004, 0], { top: 0.048, sides: 20, tile: 0.04 }), tube('plastic_black', 0.05, 0.02, [0, 0.034, 0], { sides: 20, tile: 0.1, cap: 'plastic_black' }), put([panel('fan_blades_black', [0.084, 0.084], [0, -0.042, 0], { shadow: false }), panel('fan_ring_lit', [0.1, 0.1], [0, -0.05, 0.0005], { shadow: false })], [0, 0.0545, 0], [-90, 0, 0])], { ...within, plain: true, kilos: 0.42, draws: 4, dark: UNLIT, sits: { type: 'cooler' } })
  make('memory_green', [box('circuit_green', [0.1333, 0.0305, 0.0013], [0, 0, 0], { tile: 0.1, faces: { front: 'memory_chips_green', back: 'memory_chips_green' } }), range(0, 8).map(i => [1, -1].map(s => box('plastic_black', [0.0115, 0.0155, 0.001], [-0.0567 + i * 0.0157 + (i > 3 ? 0.002 : 0), 0.0093, s * 0.0011], thin)))], { ...within, plain: true, kilos: 0.018, draws: 3, sits: { type: 'memory' } })
  make('memory_gaming', [box('memory_chips_black', [0.1333, 0.012, 0.0013], [0, 0, 0], { faces: { front: 'contacts_gold', back: 'contacts_gold' } }), box('case_black', [0.134, 0.032, 0.0068], [0, 0.006, 0], { tile: 0.12 }), [1, -1].map(s => [box('case_silver', [0.05, 0.012, 0.0006], [-0.03, 0.014, s * 0.0036], { tile: 0.1, shadow: false }), box('plastic_red', [0.018, 0.012, 0.0006], [0.012, 0.014, s * 0.0036], thin)]), box('light_strip_lit', [0.132, 0.007, 0.0062], [0, 0.038, 0], { taper: [0.94, 0.7], shadow: false })], { ...within, plain: true, kilos: 0.06, draws: 4, dark: UNLIT, sits: { type: 'memory' } })

  // ---- Drives
  make('drive_nvme', [box('circuit_black', [0.08, 0.0008, 0.022], [0, 0, 0], { tile: 0.1, faces: { top: 'drive_label_stick' } }), box('plastic_black', [0.06, 0.0014, 0.018], [-0.007, 0.0008, 0], { faces: { top: 'drive_label_stick' }, tile: 0.1 })], { ...within, plain: true, kilos: 0.008, draws: 5, sits: { type: 'drive_m2' } })
  const backSockets = (w, y, z) => [box('plastic_black', [w, 0.005, 0.002], [0, y, z], thin), box('metal_gold', [w * 0.86, 0.0012, 0.0024], [0, y + 0.002, z], thin)]
  make('drive_ssd_25', [box('case_black', [0.0699, 0.007, 0.1], [0, 0, 0], { tile: 0.2, faces: { top: 'drive_label_solid' } }), backSockets(0.034, 0.001, -0.05)], { ...within, plain: true, kilos: 0.045, draws: 3, sits: { type: 'drive_25', at: [0, 0, 0.05] } })
  make('drive_hdd_35', [box('case_silver', [0.1016, 0.022, 0.147], [0, 0.004, 0], { tile: 0.2, faces: { top: 'drive_label_disk' } }), box('circuit_green', [0.096, 0.004, 0.11], [0, 0, -0.016], { tile: 0.12 }), backSockets(0.045, 0.003, -0.0735), [-1, 1].map(s => [-0.04, 0.04].map(z => put(tube('case_black', 0.0025, 0.0006, [0, 0, 0], { sides: 6, ...thin }), [s * 0.0508, 0.012, z], [0, 0, -s * 90])))], { ...within, plain: true, kilos: 0.62, draws: 8, sits: { type: 'drive_35', at: [0, 0, 0.0735] } })
  for (const [name, tone] of [['drive_dvd', 'black'], ['drive_dvd_beige', 'beige']]) make(name, [box('case_steel', [0.146, 0.0405, 0.165], [0, 0.0005, -0.005], { tile: 0.3, faces: { top: 'drive_label_optical' } }), box(`plastic_${tone}`, [0.148, 0.0415, 0.005], [0, 0, 0.08], { tile: 0.2, faces: { front: `drive_front_${tone}` } }), backSockets(0.05, 0.01, -0.0875)], { ...within, plain: true, kilos: 0.85, draws: 12, sits: { type: 'drive_525', at: [0, 0, 0.0775] } })

  // ---- Power supplies. The back is where the lead goes in
  const rating = (watts, efficiency) => ({ supplies: { watts, efficiency }, draws: 3 })
  make('psu_300', [
    box('case_steel', [0.15, 0.086, 0.14], [0, 0, 0], { tile: 0.4, faces: { left: 'psu_label_grey' } }), put([panel('fan_blades_black', [0.076, 0.076], [0, 0, 0.0008], { shadow: false }), panel('fan_guard', [0.08, 0.08], [0, -0.002, 0.0025], { shadow: false })], [0.03, 0.005, -0.07], [0, 180, 0]), box('plastic_red', [0.018, 0.009, 0.002], [-0.045, 0.036, -0.0712], thin), slits('plastic_black', 9, [0.1, 0.003, 0.0006], [0, 0.014, 0.0702], [0, 0.007, 0]),
    // A loom of leads, tied together
    range(0, 6).map(i => put(tube(['plastic_red', 'plastic_yellow', 'plastic_black'][i % 3], 0.0018, 0.05, [0, 0, 0], { sides: 5, ...thin }), [0.04 + (i % 3) * 0.004, 0.02 + Math.floor(i / 3) * 0.004, 0.07], [90 + i * 3, 0, 0])), box('plastic_white', [0.05, 0.022, 0.012], [0.044, 0.004, 0.118], { tile: 0.1 }),
  ], { ...within, plain: 'holes', kilos: 1.5, ...rating(300, 0.7), sits: { type: 'psu', at: [0, 0, -0.07] }, ports: [inlet([-0.045, 0.017, -0.07])] })
  make('psu_750', [
    box('case_black', [0.15, 0.086, 0.14], [0, 0, 0], { tile: 0.4, faces: { left: 'psu_label_black', right: 'psu_label_black' } }), put(panel('steel_honeycomb', [0.092, 0.076], [0, 0, 0.0006], { tile: 0.08, shadow: false }), [0.024, 0.005, -0.07], [0, 180, 0]), box('plastic_black', [0.016, 0.012, 0.002], [-0.045, 0.04, -0.0712], thin),
    put(spinning(0.124, 0.002, { frame: false }), [0, 0.0866, 0.062], [-90, 0, 0]), put(panel('fan_guard', [0.126, 0.126], [0, 0, 0], { shadow: false }), [0, 0.0888, 0.063], [-90, 0, 0]),
    // Where its leads plug in, as none of them has to be there
    range(0, 8).map(i => box('plastic_black', [0.024, 0.012, 0.002], [-0.048 + (i % 4) * 0.032, i < 4 ? 0.05 : 0.022, 0.0708], { ...thin, faces: { front: 'connector_pins' } })),
  ], { ...within, plain: 'holes', kilos: 1.8, ...rating(750, 0.9), sits: { type: 'psu', at: [0, 0, -0.07] }, ports: [inlet([-0.045, 0.017, -0.07])] })
  make('psu_server', [
    box('case_steel', [0.0865, 0.04, 0.185], [0, 0, 0], { tile: 0.3, faces: { top: 'psu_label_server', left: 'case_steel' } }), put([panel('fan_blades_black', [0.036, 0.036], [0, 0, 0.0008], { shadow: false }), panel('fan_guard', [0.038, 0.038], [0, -0.001, 0.002], { shadow: false })], [0.02, 0.002, -0.0925], [0, 180, 0]),
    // A handle to pull it by, the catch that holds it, and the edge that goes into the slot
    [-1, 1].map(s => box('case_black', [0.003, 0.004, 0.024], [0.0205 + s * 0.019, 0.018, -0.104], thin)), box('case_black', [0.041, 0.004, 0.004], [0.0205, 0.018, -0.1155], thin), box('plastic_green', [0.01, 0.014, 0.012], [-0.006, 0.02, -0.098], thin), box('lamp_turn_on', [0.004, 0.004, 0.001], [-0.034, 0.031, -0.0928], thin), box('contacts_gold', [0.05, 0.0016, 0.012], [0, 0.012, 0.098], { shadow: false, faces: { top: 'contacts_gold', bottom: 'contacts_gold' } }),
  ], { ...within, plain: 'holes', kilos: 0.95, ...rating(800, 0.94), dark: UNLIT, sits: { type: 'psu_server', at: [0, 0, -0.0925] }, ports: [inlet([-0.024, 0.015, -0.0925])] })
  make('fan_case', spinning(0.12, 0.025), { ...within, plain: true, kilos: 0.14, draws: 2, sits: { type: 'fan' } })
  make('fan_case_lit', spinning(0.12, 0.025, { lit: true, blades: 'clear' }), { ...within, plain: true, kilos: 0.16, draws: 4, dark: UNLIT, sits: { type: 'fan' } })
  make('fan_case_white', spinning(0.12, 0.025, { tone: 'white', lit: true }), { ...within, plain: true, kilos: 0.16, draws: 4, dark: UNLIT, sits: { type: 'fan' } })

  // ---- Cards
  const makeCard = (name, shapes, { ports: own, ...more }) => make(name, [shapes, Object.values(portsOf({ ports: own })).map(p => hole(p, !['rj45'].includes(p.plugs[0])))], { ...within, plain: true, ports: own, ...more })
  makeCard('graphics_passive', [
    card(0.16, 0.062, 'circuit_green', 1), box('case_silver', [0.07, 0.048, 0.002], [-0.04, 0.014, 0.0025], { tile: 0.1 }), range(0, 13).map(i => box('case_silver', [0.0014, 0.048, 0.0105], [-0.073 + i * 0.0055, 0.014, 0.0085], { tile: 0.1, shadow: i % 3 === 0 })), range(0, 4).map(i => box('chip_plain', [0.011, 0.011, 0.0012], [0.012, 0.012 + i * 0.013, 0.0014], { shadow: false })),
  ], { kilos: 0.12, draws: 18, sits: carded(1), ports: [vga('out', [LEFT, 0.088, 0.006], 'left'), digital('out', 'dvi', [LEFT, 0.045, 0.006], 'left')] })
  makeCard('graphics_blower', [
    card(0.262, 0.104, 'circuit_black', 2, { back: 'card_backplate' }), box('plastic_black', [0.262, 0.1, 0.033], [0.005, 0.012, 0.0178], { tile: 0.2 }), box('case_silver', [0.176, 0.092, 0.0012], [-0.036, 0.016, 0.0349], { faces: { front: 'card_shroud' }, shadow: false }),
    // The blower draws air in at the far end and drives it out through the bracket
    put([tube('case_black', 0.041, 0.0012, [0, 0, 0], { sides: 18, ...thin }), tube('plastic_black', 0.034, 0.0014, [0, 0.0001, 0], { sides: 18, ...thin })], [0.094, 0.061, 0.0343], [90, 0, 0]), panel('fan_blades_black', [0.07, 0.07], [0.094, 0.026, 0.0362], { shadow: false }), box('plastic_green', [0.24, 0.003, 0.004], [0.005, 0.112, 0.018], thin), vent(0.016, 0.096, 0.0245, 0.0125),
  ], { kilos: 1.05, draws: 220, sits: carded(2), ports: [digital('out', 'displayport', [LEFT, 0.096, 0.006], 'left', { count: 4, step: [0, -0.024, 0] })] })
  makeCard('graphics_gaming', [
    card(0.3, 0.12, 'circuit_black', 2, { back: 'card_backplate' }), box('cooling_fins', [0.302, 0.114, 0.02], [0.025, 0.012, 0.012], { tile: 0.05, along: 'y' }),
    // A shroud with corners cut off, three fans in it, and a strip of light along the top where it shows through the side
    box('plastic_black', [0.312, 0.126, 0.011], [0.03, 0.008, 0.0275], { tile: 0.3, taper: [0.97, 1] }), [-0.072, 0.03, 0.132].map(x => [put(tube('case_black', 0.0485, 0.001, [0, 0, 0], { sides: 18, ...thin }), [x, 0.07, 0.0329], [90, 0, 0]), panel('fan_blades_white', [0.092, 0.092], [x, 0.024, 0.0346], { shadow: false }), panel('fan_ring_lit', [0.102, 0.102], [x, 0.019, 0.0352], { shadow: false })]),
    [-0.021, 0.081].map(x => [0.012, 0.11].map(y => box('case_silver', [0.03, 0.014, 0.002], [x, y, 0.0335], { turn: [0, 0, 0], ...thin }))), box('light_strip_lit', [0.2, 0.0015, 0.008], [0.03, 0.134, 0.0275], { shadow: false, faces: { front: 'plastic_black', back: 'plastic_black' } }), box('plastic_black', [0.02, 0.012, 0.008], [0.1, 0.122, 0.006], thin), vent(0.016, 0.1, 0.0245, 0.0125),
  ], { kilos: 1.5, draws: 320, dark: UNLIT, sits: carded(2), ports: [digital('out', 'displayport', [LEFT, 0.098, 0.006], 'left', { count: 3, step: [0, -0.024, 0] }), digital('out', 'hdmi', [LEFT, 0.026, 0.006], 'left')] })
  // ---- And a history of them. 1995: a bare board that draws text and windows, and has one socket
  const chips = (n, at, step, size = 0.011) => range(0, n).map(i => box('chip_plain', [size, size, 0.0012], at.map((v, k) => v + step[k] * i), { shadow: false }))
  // A fan lying on a cooler, with its blades in a ring of its own colour
  const blower = (x, y, z, d, ring, blades = 'fan_blades_black') => [put(tube(ring, d / 2, 0.001, [0, 0, 0], { sides: 18, ...thin }), [x, y, z], [90, 0, 0]), panel(blades, [d * 0.94, d * 0.94], [x, y - d * 0.47, z + 0.0016], { shadow: false })]
  makeCard('graphics_2d', [card(0.15, 0.086, 'circuit_green', 1), chips(1, [-0.052, 0.038, 0.0014], [0, 0, 0], 0.028), chips(4, [0.002, 0.052, 0.0014], [0, -0.0135, 0]), chips(2, [-0.09, 0.066, 0.0014], [0.018, 0, 0], 0.013), box('paper', [0.02, 0.01, 0.0006], [-0.05, 0.078, 0.0012], { shadow: false })], { kilos: 0.09, draws: 8, sits: carded(1), ports: [vga('out', [LEFT, 0.06, 0.006], 'left')] })
  // 1998: it only does three dimensions, and another card's picture goes through it until it has something to add
  makeCard('graphics_accelerator', [
    card(0.2, 0.096, 'circuit_blue', 1), [-0.055, 0.005].map(x => [box('cooling_fins', [0.042, 0.042, 0.007], [x, 0.036, 0.0046], { tile: 0.04 }), blower(x, 0.057, 0.0084, 0.036, 'plastic_black')]), chips(5, [0.05, 0.083, 0.0014], [0, -0.0155, 0]), chips(3, [-0.085, 0.092, 0.0014], [0.03, 0, 0]), box('metal_gold', [0.03, 0.005, PCB], [-0.06, 0.103, 0], { shadow: false }),
  ], { kilos: 0.19, draws: 26, sits: carded(1), inside: [['data_analogue_display', 'data_analogue_display']], ports: [vga('in', [LEFT, 0.088, 0.006], 'left'), vga('out', [LEFT, 0.05, 0.006], 'left')] })
  // 2005: a red board, and a robot on the cooler that nobody will see again once the case is shut
  makeCard('graphics_robot', [
    card(0.22, 0.1, 'circuit_red', 2), box('cooling_fins', [0.196, 0.084, 0.014], [0.0, 0.016, 0.009], { tile: 0.045, along: 'y' }), box('plastic_clear', [0.2, 0.09, 0.0015], [0.0, 0.013, 0.0245], thin), panel('card_robot', [0.136, 0.084], [-0.03, 0.016, 0.0256], { shadow: false }), blower(0.066, 0.058, 0.0256, 0.062, 'chrome', 'fan_blades_clear'), [0.02, 0.092].map(y => box('metal_copper', [0.2, 0.004, 0.005], [0, y, 0.019], thin)), box('lamp_tail', [0.018, 0.004, 0.002], [0.066, 0.02, 0.026], thin), vent(0.07, 0.04, 0.0245, 0.0125),
  ], { kilos: 0.48, draws: 85, dark: { ...UNLIT, lamp_tail: 'plastic_red' }, sits: carded(2), ports: [digital('out', 'dvi', [LEFT, 0.098, 0.006], 'left'), digital('out', 'dvi', [LEFT, 0.058, 0.006], 'left')] })
  // Now, for little money: short, one fan, nothing that glows
  makeCard('graphics_single', [
    card(0.165, 0.112, 'circuit_black', 2, { back: 'card_backplate' }), box('cooling_fins', [0.164, 0.1, 0.018], [-0.044, 0.012, 0.011], { tile: 0.05, along: 'y' }), box('plastic_black', [0.17, 0.112, 0.01], [-0.042, 0.008, 0.026], { tile: 0.2, taper: [0.96, 0.96] }), blower(-0.042, 0.064, 0.0314, 0.094, 'case_black'), [[-0.112, 0.016], [-0.112, 0.102], [0.028, 0.016], [0.028, 0.102]].map(([x, y]) => box('case_steel', [0.02, 0.008, 0.001], [x, y, 0.0314], thin)), vent(0.016, 0.096, 0.0245, 0.0125),
  ], { kilos: 0.55, draws: 115, sits: carded(2), ports: [digital('out', 'hdmi', [LEFT, 0.098, 0.006], 'left'), digital('out', 'displayport', [LEFT, 0.072, 0.006], 'left'), digital('out', 'dvi', [LEFT, 0.046, 0.006], 'left')] })
  // White all over, with two fans that light up
  makeCard('graphics_white', [
    card(0.25, 0.12, 'circuit_black', 2, { back: 'plastic_white' }), box('plastic_white', [0.25, 0.12, 0.0016], [-0.002, 0.008, -0.0018], { faces: { back: 'card_back_white' }, tile: 0.2 }), box('cooling_fins', [0.252, 0.112, 0.018], [0, 0.012, 0.011], { tile: 0.05, along: 'y' }), box('plastic_white', [0.262, 0.126, 0.011], [0.004, 0.006, 0.0265], { tile: 0.2, taper: [0.97, 0.97] }),
    [-0.06, 0.07].map(x => [blower(x, 0.069, 0.0322, 0.108, 'plastic_grey', 'fan_blades_white'), panel('fan_ring_lit', [0.114, 0.114], [x, 0.012, 0.0344], { shadow: false })]), [0.012, 0.114].map(y => box('case_silver', [0.026, 0.012, 0.0015], [0.005, y, 0.0322], thin)), box('light_strip_lit', [0.12, 0.0015, 0.008], [0.005, 0.132, 0.0265], { shadow: false, faces: { front: 'plastic_white', back: 'plastic_white' } }), vent(0.016, 0.1, 0.0245, 0.0125),
  ], { kilos: 1.1, draws: 220, dark: UNLIT, sits: carded(2), ports: [digital('out', 'displayport', [LEFT, 0.098, 0.006], 'left', { count: 3, step: [0, -0.024, 0] }), digital('out', 'hdmi', [LEFT, 0.026, 0.006], 'left')] })
  // The most there is: three slots thick and as long as an arm, in metal, with a bar of light down the middle
  makeCard('graphics_flagship', [
    card(0.315, 0.128, 'circuit_black', 3, { back: 'card_backplate', bracket: 'case_black' }), box('cooling_fins_black', [0.318, 0.126, 0.036], [0.034, 0.01, 0.02], { tile: 0.05, along: 'y' }), box('case_black', [0.328, 0.136, 0.011], [0.036, 0.005, 0.0442], { tile: 0.3, taper: [0.985, 0.97] }),
    [-0.072, 0.036, 0.144].map(x => [blower(x, 0.073, 0.0502, 0.103, 'case_steel'), put(tube('case_silver', 0.013, 0.001, [0, 0, 0], { sides: 14, ...thin }), [x, 0.073, 0.0518], [90, 0, 0])]), [-0.018, 0.09].map(x => [box('metal_gold', [0.004, 0.126, 0.001], [x, 0.01, 0.0502], thin), box('light_strip_lit', [0.002, 0.1, 0.001], [x, 0.023, 0.0508], { shadow: false })]),
    [0.0075, 0.1355].map(y => box('metal_gold', [0.32, 0.0015, 0.002], [0.036, y, 0.0496], thin)), box('light_strip_lit', [0.26, 0.0015, 0.01], [0.036, 0.141, 0.0442], { shadow: false, faces: { front: 'case_black', back: 'case_black' } }), box('plastic_black', [0.024, 0.012, 0.01], [0.12, 0.132, 0.008], thin), vent(0.014, 0.104, 0.0245, 0.0125), vent(0.014, 0.104, 0.0448, 0.0125),
  ], { kilos: 2.2, draws: 450, dark: UNLIT, sits: carded(3), ports: [digital('out', 'displayport', [LEFT, 0.098, 0.006], 'left', { count: 3, step: [0, -0.024, 0] }), digital('out', 'hdmi', [LEFT, 0.026, 0.006], 'left')] })
  makeCard('card_flash', [card(0.165, 0.062, 'circuit_black', 1), box('case_silver', [0.15, 0.056, 0.0125], [-0.04, 0.011, 0.0072], { tile: 0.1, faces: { front: 'card_flash_cover' } }), vent(0.02, 0.085, 0.006, 0.009), box('lamp_turn_on', [0.001, 0.003, 0.003], [LEFT - 0.0004, 0.11, 0.006], thin)], { kilos: 0.28, draws: 22, dark: UNLIT, sits: carded(1), ports: [] })
  makeCard('card_audio', [
    card(0.17, 0.098, 'circuit_black', 1), box('case_black', [0.125, 0.088, 0.0115], [-0.018, 0.014, 0.0066], { tile: 0.2, faces: { front: 'card_audio_cover' } }), range(0, 5).map(i => put(tube('metal_gold', 0.004, 0.011, [0, 0, 0], { sides: 8, ...thin }), [-0.098 + (i % 2) * 0.01, 0.022 + i * 0.016, 0.001], [90, 0, 0])),
  ], { kilos: 0.24, draws: 9, sits: carded(1), ports: [sound('out', 'jack_6', [LEFT, 0.1, 0.006], 'left', { count: 2, step: [0, -0.026, 0] }), sound('in', 'jack_6', [LEFT, 0.046, 0.006], 'left')] })
  makeCard('card_network', [
    card(0.14, 0.062, 'circuit_green', 1), box('cooling_fins', [0.034, 0.034, 0.009], [-0.04, 0.022, 0.0053], { tile: 0.04 }), [0.073, 0.051].map(y => box('chrome', [0.022, 0.017, 0.0145], [LEFT + 0.012, y - 0.0085, 0.0064], { tile: 0.1 })), box('chip_plain', [0.012, 0.012, 0.0012], [-0.006, 0.026, 0.0014], { shadow: false }), [0.084, 0.04].map(y => box('lamp_turn_on', [0.0008, 0.003, 0.003], [LEFT - 0.0002, y, 0.006], thin)),
  ], { kilos: 0.11, draws: 6, dark: UNLIT, sits: carded(1), inside: [['data_network', 'data_network']], ports: [lan([LEFT, 0.073, 0.006], 'left', { count: 2, step: [0, -0.022, 0] })] })
}

function cases(make) {
  const steel = { grips: 0.5, draws: 3, dark: UNLIT }, knob = (texture, r, at) => put(tube(texture, r, 0.003, [0, 0, 0], { sides: 12, ...thin }), at, [90, 0, 0])
  const front = (at, extra) => usb(at, { amps: 1, ...extra })
  // ---- 1999. Beige, heavy and full of room. Open, the left side is off and leans nowhere
  for (const [name, side] of [['tower_beige', 'closed'], ['tower_beige_open', 'open']]) {
    const w = 0.19, h = 0.43, d = 0.43, { parts: shell, bays, Z } = tower({ w, h, d, steel: 'case_steel', skin: 'plastic_beige', side, psu: 0.338, boardAt: 0.018 })
    make(name, [
      shell, cage(2, 0.2, Z - 0.02), box('plastic_beige', [w, 0.21, 0.02], [0, 0, Z + 0.01], { tile: 0.4 }), box('plastic_beige', [w, 0.022, 0.02], [0, h - 0.022, Z + 0.01], { tile: 0.4 }), [-1, 1].map(s => box('plastic_beige', [0.0195, h - 0.23, 0.02], [s * (w / 2 - 0.00975), 0.21, Z + 0.01], { tile: 0.4 })),
      // Two bays with a drive each if there is one, a blank, and a floppy drive
      [0.4085, 0.3645, 0.3205, 0.2765].map(y => box('plastic_beige', [0.152, 0.002, 0.018], [0, y - 0.0435, Z + 0.009], thin)), box('plastic_beige', [0.15, 0.04, 0.012], [0, 0.2775, Z + 0.01], { tile: 0.2 }), box('plastic_beige', [0.15, 0.062, 0.014], [0, 0.211, Z + 0.008], { tile: 0.2 }), box('plastic_beige', [0.102, 0.026, 0.004], [0, 0.238, Z + 0.017], { faces: { front: 'floppy_front' } }),
      knob('plastic_white', 0.013, [0, 0.165, Z + 0.02]), knob('plastic_grey', 0.006, [0.035, 0.165, Z + 0.02]), box('lamp_turn_on', [0.008, 0.003, 0.002], [-0.04, 0.17, Z + 0.021], thin), box('lamp_tail', [0.008, 0.003, 0.002], [-0.04, 0.162, Z + 0.021], thin), slits('plastic_black', 12, [0.1, 0.003, 0.001], [0, 0.03, Z + 0.0202], [0, 0.009, 0]), box('case_silver', [0.022, 0.022, 0.001], [0.07, 0.185, Z + 0.0205], thin),
    ], { ...steel, kilos: 7.5, sits: { type: 'case' }, ports: [], bays: [...bays, { type: 'drive_525', count: 2, at: [0, 0.365, Z + 0.016], step: [0, -0.044, 0] }, { type: 'drive_35', count: 2, at: [0, 0.2, Z - 0.02], step: [0, -0.036, 0] }, { type: 'drive_25', at: [0, 0.12, Z - 0.03] }] })
  }
  // ---- 2005. Black and silver with a window cut in the side and a blue tube behind it
  {
    const w = 0.2, h = 0.46, d = 0.46, { parts: shell, bays, X, Z } = tower({ w, h, d, steel: 'case_black', skin: 'plastic_black', side: 'window', psu: 0.364, boardAt: 0.04 }), gap = [0.02, 0.06, 0.34, 0.34]
    make('tower_window', [
      shell, cage(2, 0.2, Z - 0.03), cut('case_black', d, h, [gap], [-X, 0, 0], [0, -90, 0]), panel('case_acrylic', [0.34, 0.34], [-X + 0.0015, 0.06, 0.02], { turn: [0, -90, 0], double: true, shadow: false }), [0.06, 0.394].map(y => box('rubber', [0.004, 0.006, 0.34], [-X, y, 0.02], thin)), [-0.147, 0.187].map(z => box('rubber', [0.004, 0.34, 0.006], [-X, 0.06, z], thin)),
      put(tube('neon_blue', 0.005, 0.3, [0, 0, 0], { sides: 8, shadow: false }), [-X + 0.012, 0.386, -0.13], [90, 0, 0]),
      box('plastic_black', [w, 0.26, 0.024], [0, 0, Z + 0.012], { tile: 0.3 }), box('case_silver', [0.05, 0.22, 0.008], [0, 0.02, Z + 0.027], { tile: 0.3, taper: [0.6, 1] }), box('plastic_black', [w, 0.02, 0.024], [0, h - 0.02, Z + 0.012], { tile: 0.3 }), [-1, 1].map(s => box('case_silver', [0.0245, h - 0.28, 0.03], [s * (X - 0.01225), 0.26, Z + 0.015], { tile: 0.3 })),
      [0.438, 0.394, 0.35, 0.306].map(y => box('plastic_black', [0.152, 0.002, 0.02], [0, y - 0.0435, Z + 0.01], thin)), [0.3065, 0.2625].map(y => box('steel_honeycomb', [0.15, 0.04, 0.002], [0, y, Z + 0.016], { tile: 0.08 })), knob('chrome', 0.012, [0, 0.195, Z + 0.031]), box('neon_blue', [0.02, 0.004, 0.002], [0, 0.17, Z + 0.032], thin), [-1, 1].map(s => slits('plastic_black', 14, [0.045, 0.004, 0.001], [s * 0.066, 0.03, Z + 0.0245], [0, 0.013, 0])),
    ], { ...steel, draws: 9, kilos: 8.8, sits: { type: 'case' }, lamps: [{ at: [-0.02, 0.3, 0], color: '#5cb0f2', power: 0.9, reach: 0.25 }], ports: [front([-0.02, 0.06, Z + 0.031], { count: 2, step: [0.028, 0, 0] })], bays: [...bays, { type: 'drive_525', count: 2, at: [0, 0.3945, Z + 0.02], step: [0, -0.044, 0] }, { type: 'drive_35', count: 2, at: [0, 0.2, Z - 0.03], step: [0, -0.036, 0] }, { type: 'drive_25', at: [0, 0.12, Z - 0.04] }, { type: 'fan', at: [0, 0.04, Z - 0.014] }] })
  }
  // ---- Now. Glass down the whole side, a shroud over the supply, and fans one above the other
  for (const [name, tone, skin] of [['tower_gaming', 'black', 'case_black'], ['tower_gaming_white', 'white', 'plastic_white']]) {
    const w = 0.23, h = 0.49, d = 0.47, { parts: shell, bays, X, Z } = tower({ w, h, d, steel: skin, skin, side: 'glass', floor: 0.02, psu: 0.026, boardAt: 0.16 }), open = tone === 'white'
    make(name, [
      shell, box(skin, [w - 0.006, 0.003, d - 0.07], [0, 0.126, -0.033], { tile: 0.4 }), cut(skin, d - 0.07, 0.106, [[-0.1, 0.012, 0.14, 0.08]], [-X + 0.006, 0.02, -0.033], [0, -90, 0]),
      // The front: mesh on the black one and glass on the white one, with the fans right behind it
      open ? panel('case_glass', [w, h - 0.03], [0, 0.02, Z + 0.004], { double: true, shadow: false }) : panel('steel_honeycomb', [w - 0.02, h - 0.05], [0, 0.03, Z + 0.006], { tile: 0.1, double: true }), [0.012, h - 0.022].map(y => box(skin, [w, 0.02, 0.016], [0, y, Z + 0.002], { tile: 0.3 })), [-1, 1].map(s => box(skin, [0.01, h - 0.012, 0.016], [s * (X - 0.005), 0.012, Z + 0.002], { tile: 0.3 })), box('light_strip_lit', [0.004, h - 0.07, 0.002], [X - 0.005, 0.035, Z + 0.011], { shadow: false }), box('light_strip_lit', [0.004, h - 0.07, 0.002], [-X + 0.005, 0.035, Z + 0.011], { shadow: false }),
      put(panel('steel_honeycomb', [w - 0.05, 0.28], [0, 0, 0], { tile: 0.1, shadow: false }), [0, h + 0.0006, 0.13], [-90, 0, 0]), box('chrome', [0.016, 0.003, 0.016], [0.07, h, Z - 0.03], thin), box('lamp_turn_on', [0.005, 0.0034, 0.005], [0.07, h, Z - 0.03], thin),
    ], { ...steel, draws: 8, kilos: 8.2, sits: { type: 'case' }, lamps: [{ at: [-0.04, 0.42, 0.06], color: '#d6eefc', power: 0.7, reach: 0.2 }], ports: [front([0.03, h + 0.0005, Z - 0.03], { count: 2, step: [-0.026, 0, 0], facing: 'up' }), sound('out', 'jack_3', [-0.03, h + 0.0005, Z - 0.03], 'up')], bays: [...bays, { type: 'fan', count: 3, at: [0, 0.1, Z - 0.018], step: [0, 0.123, 0] }, { type: 'fan', at: [-0.04, 0.35, -Z + 0.018] }, { type: 'drive_25', count: 2, at: [X - 0.004, 0.2, 0.175], step: [0, 0.085, 0], turn: [0, 0, 90] }, { type: 'drive_35', at: [0, 0.03, Z - 0.05] }] })
  }
  // ---- A server that stands on the floor. Its supplies slide in from the back, two of them in case one gives up
  {
    const w = 0.22, h = 0.46, d = 0.6, { parts: shell, bays, X, Z } = tower({ w, h, d, steel: 'case_steel', skin: 'case_black', boardAt: 0.028 }), low = h - 0.094
    shell.splice(shell.findIndex(p => p.shape === 'wall'), 1, cut('case_steel', w, h - 0.012, [[-(X - 0.036), 0.028 + 0.144 - 0.012, 0.046, 0.158], [-(X - 0.0765), 0.014, 0.119, 0.1465], [0.0, low - 0.012, 0.09, 0.084]], [0, 0.012, -Z], [0, 180, 0]))
    make('tower_server', [
      shell, [-1, 1].map(s => box('case_black', [s < 0 ? 0.04 : 0.076, h, 0.03], [s < 0 ? -X + 0.02 : X - 0.038, 0, Z + 0.015], { tile: 0.3 })), box('case_black', [0.104, 0.03, 0.03], [-0.018, 0, Z + 0.015], { tile: 0.3 }), box('case_black', [0.104, 0.16, 0.03], [-0.018, 0.3, Z + 0.015], { tile: 0.3 }), box('plastic_black', [0.104, 0.27, 0.004], [-0.018, 0.03, Z - 0.16]), slits('case_black', 9, [0.104, 0.002, 0.03], [-0.018, 0.03, Z + 0.015], [0, 0.0335, 0]),
      panel('steel_honeycomb', [0.096, 0.12], [-0.018, 0.32, Z + 0.0306], { tile: 0.08 }), slits('plastic_black', 22, [0.05, 0.004, 0.001], [X - 0.038, 0.03, Z + 0.0303], [0, 0.015, 0]), box('lamp_turn_on', [0.006, 0.006, 0.001], [X - 0.06, 0.43, Z + 0.0305], thin), box('plastic_blue', [0.012, 0.008, 0.001], [X - 0.04, 0.429, Z + 0.0305], thin), knob('chrome', 0.008, [X - 0.018, 0.433, Z + 0.03]),
    ], { ...steel, draws: 14, kilos: 17, ports: [front([X - 0.05, 0.39, Z + 0.03], { count: 2, step: [0.026, 0, 0] })], bays: [...bays, { type: 'psu_server', count: 2, at: [0, low, -Z + 0.002], step: [0, 0.0415, 0] }, { type: 'drive_35', count: 8, at: [-0.018, 0.0325, Z + 0.0285], step: [0, 0.0335, 0] }] })
  }
  // ---- 1995. A base unit that lies flat and has the monitor on top of it
  for (const [name, lid] of [['desktop_beige', true], ['desktop_beige_open', false]]) {
    const w = 0.48, h = 0.165, d = 0.43, X = w / 2, Z = d / 2, board = [-X + 0.164, 0.02, -Z + 0.1325], metal = { tile: 0.4 }
    make(name, [
      box('case_steel', [w, 0.002, d], [0, 0.01, 0], metal), [-1, 1].map(s => box(lid ? 'plastic_beige' : 'case_steel', [0.002, h - 0.01, d], [s * (X - 0.001), 0.01, 0], metal)), lid && box('plastic_beige', [w, 0.002, d], [0, h - 0.002, 0], metal), [-0.2, 0.2].flatMap(x => [-0.18, 0.18].map(z => box('rubber', [0.03, 0.01, 0.03], [x, 0, z]))),
      // Seen from behind, the sockets and slots are on the right
      cut('case_steel', w, h - 0.01, [[-(board[0] + 0.0705), 0.01, 0.158, 0.046], [-(board[0] - 0.0805), 0.008, 0.1465, 0.124], [-0.155, 0.008, 0.148, 0.084]], [0, 0.01, -Z], [0, 180, 0]), range(0, 7).map(i => box('case_steel', [0.0185, 0.118, 0.0008], [board[0] - 0.1525 + SLOT - PITCH * i - 0.006, 0.02, -Z + 0.0036], { ...metal, shadow: false })),
      box('plastic_beige', [0.318, h - 0.012, 0.022], [-X + 0.159, 0.008, Z + 0.011], metal), box('plastic_beige', [0.01, h - 0.012, 0.022], [X - 0.005, 0.008, Z + 0.011], metal), box('plastic_beige', [0.152, 0.018, 0.022], [X - 0.086, 0.008, Z + 0.011], metal), box('plastic_beige', [0.152, 0.047, 0.022], [X - 0.086, 0.113, Z + 0.011], metal), [0.068].map(y => box('plastic_beige', [0.152, 0.002, 0.018], [X - 0.086, y, Z + 0.009], thin)),
      box('plastic_beige', [0.102, 0.028, 0.003], [X - 0.086, 0.122, Z + 0.0225], { faces: { front: 'floppy_front' } }), slits('plastic_black', 8, [0.12, 0.003, 0.001], [-0.15, 0.03, Z + 0.0225], [0, 0.009, 0]), knob('plastic_white', 0.011, [0.04, 0.125, Z + 0.022]), box('lamp_turn_on', [0.008, 0.004, 0.002], [0.01, 0.128, Z + 0.023], thin), box('lamp_tail', [0.008, 0.004, 0.002], [0.01, 0.119, Z + 0.023], thin), box('plastic_grey', [0.05, 0.016, 0.001], [-0.19, 0.126, Z + 0.0225], thin),
    ], { ...steel, kilos: 8.4, bears: 40, ports: [], bays: [{ type: 'board', at: [board[0] - 0.1525, board[1], board[2]], turn: [-90, -90, 0] }, { type: 'psu', at: [0.155, 0.014, -Z + 0.002] }, { type: 'drive_525', count: 2, at: [X - 0.086, 0.0695, Z + 0.018], step: [0, -0.0435, 0] }, { type: 'drive_35', at: [-0.1, 0.02, Z - 0.02] }] })
  }
  // ---- Sealed ones, which come as they are
  const sealed = (watts, more) => ({ grips: 0.5, draws: watts, dark: UNLIT, inside: [['data_usb', 'data_network']], ...more })
  make('tower_office', [
    box('plastic_black', [0.175, 0.36, 0.4], [0, 0.008, -0.01], { tile: 0.4, faces: { back: 'case_steel' } }), box('plastic_black', [0.175, 0.36, 0.022], [0, 0.008, 0.2], { tile: 0.4, taper: [0.98, 1] }), [-1, 1].map(s => box('case_silver', [0.014, 0.35, 0.026], [s * 0.076, 0.012, 0.202], { tile: 0.3 })), box('plastic_black', [0.136, 0.0415, 0.004], [0, 0.3, 0.212], { faces: { front: 'drive_front_black' } }), box('plastic_black', [0.136, 0.04, 0.004], [0, 0.256, 0.212], { tile: 0.2 }),
    knob('chrome', 0.011, [0, 0.215, 0.212]), box('lamp_turn_on', [0.01, 0.003, 0.002], [0, 0.198, 0.213], thin), slits('case_black', 12, [0.11, 0.004, 0.001], [0, 0.03, 0.2115], [0, 0.009, 0]), [-0.07, 0.07].flatMap(x => [-0.17, 0.17].map(z => box('rubber', [0.02, 0.008, 0.03], [x, 0, z]))),
    put([panel('fan_blades_black', [0.09, 0.09], [0, 0, 0.0006], { shadow: false }), panel('fan_guard', [0.094, 0.094], [0, -0.002, 0.002], { shadow: false })], [-0.02, 0.16, -0.21], [0, 180, 0]), range(0, 4).map(i => box('case_black', [0.11, 0.016, 0.001], [-0.02, 0.04 + i * 0.0203, -0.2104], thin)),
  ], sealed(140, { kilos: 8.6, ports: [inlet([-0.045, 0.32, -0.21]), usb([0.05, 0.27, -0.21], { count: 4, rows: 2, step: [0.021, 0, 0], row: [0, -0.015, 0], facing: 'back' }), lan([0.06, 0.234, -0.21], 'back'), vga('out', [0.06, 0.206, -0.21], 'back'), digital('out', 'dvi', [0.06, 0.18, -0.21], 'back'), sound('out', 'jack_3', [0.06, 0.155, -0.21], 'back'), front([-0.02, 0.176, 0.2115], { count: 2, step: [0.03, 0, 0] })] }))
  make('desktop_slim', [
    box('plastic_black', [0.33, 0.092, 0.35], [0, 0.006, -0.01], { tile: 0.4, faces: { back: 'case_steel' } }), box('case_silver', [0.332, 0.094, 0.02], [0, 0.005, 0.172], { tile: 0.3 }), box('plastic_black', [0.148, 0.0415, 0.004], [-0.075, 0.05, 0.1825], { faces: { front: 'drive_front_black' } }), slits('plastic_black', 5, [0.14, 0.003, 0.001], [-0.075, 0.014, 0.1825], [0, 0.007, 0]), knob('plastic_black', 0.01, [0.13, 0.07, 0.182]), box('lamp_turn_on', [0.004, 0.004, 0.002], [0.1, 0.068, 0.183], thin), slits('case_black', 12, [0.004, 0.0006, 0.18], [-0.1, 0.098, -0.02], [0.018, 0, 0]),
    [-0.14, 0.14].flatMap(x => [-0.15, 0.15].map(z => box('rubber', [0.024, 0.006, 0.024], [x, 0, z]))),
  ], sealed(75, { kilos: 6.2, bears: 35, ports: [inlet([0.13, 0.04, -0.185]), usb([0.03, 0.06, -0.185], { count: 4, rows: 2, step: [0.021, 0, 0], row: [0, -0.015, 0], facing: 'back' }), lan([-0.005, 0.052, -0.185], 'back'), vga('out', [-0.05, 0.06, -0.185], 'back'), digital('out', 'displayport', [-0.05, 0.034, -0.185], 'back'), sound('out', 'jack_3', [-0.09, 0.04, -0.185], 'back'), front([0.04, 0.03, 0.182], { count: 2, step: [0.028, 0, 0] })] }))
  make('computer_mini', [
    box('case_black', [0.13, 0.044, 0.13], [0, 0.004, 0], { tile: 0.3 }), box('plastic_black', [0.126, 0.003, 0.126], [0, 0.048, 0], { tile: 0.3, taper: [0.97, 0.97] }), [-1, 1].map(s => slits('plastic_black', 9, [0.001, 0.02, 0.005], [s * 0.0652, 0.018, -0.045], [0, 0, 0.0112])), knob('chrome', 0.006, [0.048, 0.026, 0.065]), box('lamp_turn_on', [0.003, 0.003, 0.001], [0.034, 0.0245, 0.0655], thin), box('rubber', [0.1, 0.004, 0.1], [0, 0, 0]),
  ], sealed(28, { kilos: 0.7, ports: [{ type: 'power_dc', plug: 'barrel', volts: [9, 20], at: [0.05, 0.026, -0.065], facing: 'back' }, digital('out', 'hdmi', [0.024, 0.026, -0.065], 'back', { count: 2, step: [-0.026, 0, 0] }), lan([-0.028, 0.026, -0.065], 'back'), usb([-0.05, 0.032, -0.065], { count: 2, rows: 2, row: [0, -0.013, 0], facing: 'back' }), front([-0.04, 0.026, 0.065], { count: 2, step: [0.024, 0, 0] }), sound('out', 'jack_3', [0.014, 0.026, 0.065], 'front')] }))
  // ---- What goes on the desk
  const captive = (at, more) => ({ grips: 0.7, ports: [{ type: 'data_usb', plug: 'usb_b', volts: [4.5, 5.5], at, facing: 'back' }], ...more })
  make('keyboard_beige', [box('plastic_beige', [0.45, 0.02, 0.165], [0, 0.006, 0], { tile: 0.4, turn: [5, 0, 0], faces: { top: 'plastic_beige' } }), put(panel('keys_beige', [0.43, 0.14], [0, 0, 0], { shadow: false }), [0, 0.0265, 0.07], [-85, 0, 0])], captive([0, 0.02, -0.084], { kilos: 1.2, draws: 0.5 }))
  make('keyboard_gaming', [box('case_black', [0.44, 0.016, 0.145], [0, 0.006, 0], { tile: 0.4, turn: [5, 0, 0] }), put(panel('keys_lit', [0.43, 0.133], [0, 0, 0], { shadow: false }), [0, 0.0222, 0.066], [-85, 0, 0]), box('light_strip_lit', [0.43, 0.002, 0.003], [0, 0.003, 0.072], { shadow: false })], captive([0, 0.018, -0.074], { kilos: 1.1, draws: 2, dark: UNLIT }))
  const mouse = (body, low) => [hull(body, [[-0.058, 0.02, 0.008, 0, 0.006], [-0.052, 0.046, 0.022, 0, 0.012], [-0.03, 0.06, 0.034, 0, 0.018], [0.01, 0.062, 0.036, 0, 0.019], [0.04, 0.058, 0.022, 0, 0.012], [0.053, 0.042, 0.014, 0, 0.008], [0.057, 0.02, 0.006, 0, 0.005]], { smooth: 1, outline: 'round', tile: 0.2, turn: [0, 180, 0] }), box(low, [0.05, 0.002, 0.09], [0, 0, 0], thin), put(tube('plastic_black', 0.007, 0.006, [0, 0, 0], { sides: 8, ...thin }), [0.003, 0.0205, -0.032], [0, 0, 90])]
  make('mouse_beige', mouse('plastic_beige', 'plastic_grey'), captive([0, 0.012, -0.054], { kilos: 0.11, draws: 0.4 }))
  make('mouse_gaming', [mouse('plastic_black', 'plastic_black'), box('light_strip_lit', [0.054, 0.003, 0.08], [0, 0.003, 0], { shadow: false })], captive([0, 0.012, -0.054], { kilos: 0.1, draws: 0.6, dark: UNLIT }))
}

// ---- Monitors. Every one has a screen that can be off, show its demo, or show what is put on it. screens.js does that
function monitors(make) {
  const screen = (texture, size, off) => ({ screens: [{ name: 'screen', texture, size, off }], dark: { [texture]: off, lamp_turn_on: 'lamp_turn', light_strip_lit: 'light_strip_dark', fan_ring_lit: 'fan_ring_dark' } })
  // Four bars round a picture: wide at the sides, and at the top and bottom
  const frame = (texture, w, h, [side, over, under], [x, y, z], deep, extra) => [[-1, 1].map(s => box(texture, [side, h, deep], [x + s * (w / 2 + side / 2), y, z], { tile: 0.3, ...extra })), box(texture, [w + side * 2, over, deep], [x, y + h, z], { tile: 0.3, ...extra }), box(texture, [w + side * 2, under, deep], [x, y - under, z], { tile: 0.3, ...extra })]
  const tubes = (name, { w, h, rims, skin, deep, dome, demo, size, ports, kilos, draws, foot, badge }) => {
    const [side, over, under] = rims, low = foot + under, W = w + side * 2, H = h + over + under, mid = foot + H / 2, Z = 0.14
    make(name, [
      frame(skin, w, h, rims, [0, low, Z], 0.05), bulge(demo, w + 0.004, h + 0.004, [0, low - 0.002, Z + 0.016], ...dome), box('plastic_black', [w + 0.01, h + 0.01, 0.004], [0, low - 0.005, Z - 0.02], { tile: 0.3 }), frame('plastic_black', w - 0.006, h - 0.006, [0.006, 0.006, 0.006], [0, low + 0.003, Z + 0.001], 0.02, { shadow: false }),
      hull(skin, [[-deep + Z, W * 0.46, H * 0.44, 0, mid + H * 0.04], [-deep + Z + 0.05, W * 0.52, H * 0.5, 0, mid + H * 0.04], [-0.12 + Z, W * 0.86, H * 0.88, 0, mid], [-0.024 + Z, W * 0.985, H * 0.98, 0, mid]], { tile: 0.4, cut: 0.12 }), [-1, 1].map(s => slits('plastic_black', 9, [0.002, 0.004, 0.07], [s * W * 0.452, mid - 0.02, Z - 0.095], [-s * 0.0007, 0.011, 0])),
      // A foot that swivels, a button, a light, and what it is called
      tube(skin, 0.13, 0.014, [0, 0, 0], { sides: 16, tile: 0.4 }), tube(skin, 0.075, foot + 0.02, [0, 0.01, 0], { sides: 12, top: 0.1, tile: 0.4 }), box(skin, [0.018, 0.009, 0.003], [w / 2 - 0.006, low - under * 0.62, Z + 0.026], { tile: 0.2 }), box('lamp_turn_on', [0.006, 0.003, 0.002], [w / 2 - 0.028, low - under * 0.55, Z + 0.026], thin), range(0, 4).map(i => box('plastic_grey', [0.011, 0.005, 0.002], [-0.03 + i * 0.016, low - under * 0.6, Z + 0.026], thin)), box(badge, [0.036, 0.008, 0.001], [-w / 2 + 0.018, low - under * 0.62, Z + 0.0255], thin),
    ], { grips: 0.45, kilos, draws, ...screen(demo, size, 'screen_off_tube'), ports: ports(Z - deep, mid) })
  }
  tubes('monitor_crt_17', { w: 0.325, h: 0.244, rims: [0.036, 0.032, 0.052], skin: 'plastic_beige', deep: 0.4, dome: [0.013, 0.01], demo: 'desktop_classic', size: [1024, 768], kilos: 16, draws: 90, foot: 0.05, badge: 'plastic_blue', ports: (z, y) => [inlet([-0.05, y - 0.03, z]), vga('in', [0.04, y - 0.03, z], 'back')] })
  // The front of the large one is flat from top to bottom
  tubes('monitor_crt_20', { w: 0.388, h: 0.291, rims: [0.03, 0.03, 0.048], skin: 'plastic_grey', deep: 0.46, dome: [0.009, 0], demo: 'desktop_workstation', size: [1600, 1200], kilos: 29, draws: 140, foot: 0.055, badge: 'plastic_red', ports: (z, y) => [inlet([-0.07, y - 0.04, z]), vga('in', [0.0, y - 0.04, z], 'back'), usb([0.06, y - 0.04, z], { volts: undefined, amps: undefined, count: 2, step: [0.024, 0, 0], facing: 'back' })] })

  const flatOne = (name, { w, h, rims, rim, back, demo, size, kilos, draws, up, thick, stand, extra = [], ports }) => {
    const [side, over, under] = rims, low = up + under, W = w + side * 2, H = h + over + under
    make(name, [frame(rim, w, h, rims, [0, low, 0], thick), panel(demo, [w, h], [0, low, thick / 2 - 0.003], { shadow: false }), box(back, [W - 0.004, H - 0.004, thick * 0.6], [0, up + 0.002, -thick * 0.2], { tile: 0.4 }), box('lamp_turn_on', [0.005, 0.0025, 0.001], [W / 2 - 0.022, low - under * 0.6, thick / 2], thin), stand, extra], { grips: 0.5, kilos, draws, ...screen(demo, size, 'screen_off_lcd'), ports })
  }
  const hump = (texture, w, h, y, z, deep) => box(texture, [w, deep, h], [0, y + h / 2, z], { turn: [-90, 0, 0], taper: [0.86, 0.86], tile: 0.4 })
  flatOne('monitor_lcd_15', { w: 0.304, h: 0.228, rims: [0.015, 0.015, 0.034], rim: 'plastic_grey', back: 'plastic_black', demo: 'desktop_meadow', size: [1024, 768], kilos: 3.4, draws: 24, up: 0.075, thick: 0.032, extra: [hump('plastic_black', 0.22, 0.16, 0.12, -0.014, 0.024), range(0, 5).map(i => box('plastic_black', [0.01, 0.004, 0.002], [-0.03 + i * 0.015, 0.088, 0.016], thin))], stand: [box('plastic_grey', [0.21, 0.014, 0.16], [0, 0, -0.01], { tile: 0.3, taper: [0.9, 0.86] }), box('plastic_grey', [0.07, 0.12, 0.022], [0, 0.01, -0.035], { tile: 0.3, turn: [-4, 0, 0] })], ports: [inlet([-0.05, 0.15, -0.038]), vga('in', [0.05, 0.15, -0.038], 'back')] })
  flatOne('monitor_lcd_19', { w: 0.376, h: 0.301, rims: [0.013, 0.013, 0.026], rim: 'case_silver', back: 'plastic_grey', demo: 'desktop_office', size: [1280, 1024], kilos: 6.3, draws: 38, up: 0.095, thick: 0.03, extra: [hump('plastic_grey', 0.26, 0.2, 0.16, -0.013, 0.026), box('plastic_black', [0.06, 0.006, 0.001], [0, 0.105, 0.0155], thin)], stand: [tube('case_silver', 0.12, 0.012, [0, 0, -0.02], { sides: 20, top: 0.112, tile: 0.4 }), box('case_silver', [0.062, 0.17, 0.024], [0, 0.01, -0.05], { tile: 0.3 })], ports: [inlet([-0.08, 0.2, -0.039]), vga('in', [0, 0.2, -0.039], 'back'), digital('in', 'dvi', [0.07, 0.2, -0.039], 'back')] })
  flatOne('monitor_ips_22', { w: 0.477, h: 0.268, rims: [0.016, 0.016, 0.024], rim: 'plastic_black', back: 'plastic_black', demo: 'desktop_studio', size: [1920, 1080], kilos: 5.1, draws: 32, up: 0.1, thick: 0.024, extra: [hump('plastic_black', 0.3, 0.17, 0.15, -0.011, 0.026), box('chrome', [0.509, 0.003, 0.026], [0, 0.1, 0], thin)], stand: [box('plastic_black', [0.25, 0.01, 0.18], [0, 0, -0.01], { tile: 0.3 }), box('chrome', [0.252, 0.002, 0.182], [0, 0, -0.01], thin), box('case_silver', [0.05, 0.19, 0.016], [0, 0.008, -0.048], { tile: 0.3 })], ports: [inlet([-0.1, 0.19, -0.037]), vga('in', [-0.03, 0.19, -0.037], 'back'), digital('in', 'dvi', [0.03, 0.19, -0.037], 'back'), digital('in', 'hdmi', [0.085, 0.19, -0.037], 'back'), sound('out', 'jack_3', [0.115, 0.19, -0.037], 'back')] })
  flatOne('monitor_gaming_27', {
    w: 0.597, h: 0.336, rims: [0.006, 0.006, 0.016], rim: 'plastic_black', back: 'case_black', demo: 'desktop_game', size: [2560, 1440], kilos: 7.4, draws: 60, up: 0.13, thick: 0.018,
    extra: [hump('case_black', 0.36, 0.22, 0.2, -0.008, 0.034), put(panel('fan_ring_lit', [0.17, 0.17], [0, 0, 0], { shadow: false }), [0, 0.235, -0.0428], [0, 180, 0]), box('light_strip_lit', [0.18, 0.0015, 0.004], [0, 0.129, 0.004], { shadow: false })],
    stand: [[-1, 1].map(s => box('case_black', [0.028, 0.012, 0.3], [s * 0.1, 0, 0.012], { tile: 0.3, turn: [0, s * 34, 0], taper: [0.8, 0.94] })), box('case_black', [0.06, 0.4, 0.03], [0, 0.006, -0.074], { tile: 0.3, taper: [0.8, 0.8] }), box('case_black', [0.06, 0.06, 0.04], [0, 0.29, -0.058], { tile: 0.2 }), box('plastic_red', [0.061, 0.006, 0.031], [0, 0.15, -0.074], thin)],
    ports: [inlet([-0.13, 0.24, -0.042]), digital('in', 'displayport', [0.1, 0.24, -0.042], 'back'), digital('in', 'hdmi', [0.13, 0.24, -0.042], 'back', { count: 2, step: [0.026, 0, 0] }), sound('out', 'jack_3', [0.1, 0.27, -0.042], 'back')],
  })
}

// The screens that were here before. A frame painted on the texture stays round whatever is shown
const PAINTED = { screen_terminal: 4 / 64, screen_radar: 4 / 64, screen_chart: 4 / 64, screen_static: 4 / 64, screen_error: 4 / 64 }
const SIZES = { phone_screen: [360, 720], till_screen: [800, 600], card_reader: [240, 320], self_checkout_screen: [1024, 768], cash_machine_screen: [800, 600], screen_match: [1920, 1080], screen_nature: [1920, 1080], screen_cartoon: [1920, 1080] }
const worn = parts => new Set(parts.flatMap(p => [p.texture, p.cap, ...Object.values(p.faces ?? {})]).filter(t => /(^|_)screen(_|$)/.test(t ?? '') && t !== 'folding_screen'))

export function computers({ kind, prop, props }) {
  const make = (name, shapes, { plain, ...more }) => {
    prop(name, shapes, plain === true ? [] : Object.values(portsOf(more)).map(p => hole(p)))
    Object.assign(props[name], more)
  }
  kind('component')
  parts(make, props)
  kind('computer')
  cases(make)
  kind('display')
  monitors(make)
  for (const made of Object.values(props)) {
    if (made.screens) continue
    const list = [...worn(made.parts)]
    if (list.length) made.screens = list.map(texture => ({ name: list.length > 1 ? texture.replace(/^screen_|_screen$/, '') : 'screen', texture, size: SIZES[texture] ?? [640, 480], off: 'screen_off_lcd', ...(PAINTED[texture] && { margin: PAINTED[texture] }) }))
  }
  // ---- Whole ones: every part where its bay has it, as a single thing with the ports of them all
  kind('computer')
  for (const name of Object.keys(BUILDS)) {
    const wiring = new Wiring(), spots = spotsOf(name, 'it')
    for (const s of spots) wiring.add(s.id, props[s.prop], s)
    for (const s of spots) {
      const why = s.in && wiring.fit(s.id, s.in).why
      if (why) throw new Error(`${name}: ${s.id} into ${s.in}: ${why}`)
    }
    const shapes = [], ports = [], lamps = []
    let draws = 0, kilos = 0, efficiency = 1
    for (const { id, at, turn = [0, 0, 0], made } of wiring.items.values()) {
      shapes.push(...put(made.parts, at, turn))
      for (const { count, rows, step, row, ...port } of made.ports ?? []) for (const p of Object.values(portsOf({ ports: [{ count, rows, step, row, ...port }] }))) {
        const { at: spot, way } = wiring.spot({ item: id, port: Object.keys(wiring.item(id).ports).find(k => wiring.item(id).ports[k].at.every((v, i) => Math.abs(v - p.at[i]) < 1e-9)) })
        ports.push({ ...port, at: spot, facing: way.map(v => Math.round(v * 1e6) / 1e6 + 0) })
      }
      lamps.push(...(made.lamps ?? []))
      draws += made.draws ?? 0
      kilos += made.kilos ?? 0
      efficiency = made.supplies?.efficiency ?? efficiency
    }
    prop(`computer_${name}`, shapes)
    Object.assign(props[`computer_${name}`], { kilos: Math.round(kilos * 10) / 10, grips: 0.5, draws: Math.round(draws / efficiency), dark: UNLIT, inside: [['data_usb', 'data_network']], ports, ...(lamps.length && { lamps }) })
  }
}
