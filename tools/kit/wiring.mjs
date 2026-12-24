// What plugs into what: sockets, leads and boxes with ports of their own, and the ports, weight and power of everything else.
// The types, plugs and cables are in scripts/lib/ports.js, and what they do together in scripts/lib/wiring.js
import { range } from '../pixels.mjs'
import { box, panel, tube, ball } from '../prop-lib.mjs'
import { racks } from './racks.mjs'
import { PLUGS, TYPES, portsOf } from '../../scripts/lib/ports.js'

// What most things say about their ports. A mains lead goes into whatever runs on the mains of any country
const anywhere = [100, 240]
const mains = (at, extra) => ({ type: 'power_ac', role: 'in', plug: 'iec_c13', volts: anywhere, at, facing: 'back', ...extra })
const socket = (at, extra) => ({ type: 'power_ac', role: 'out', plug: 'mains', volts: 230, amps: 13, at, ...extra })
const usb = (at, extra) => ({ type: 'data_usb', plug: 'usb_a', volts: 5, amps: 1.5, at, ...extra })
const network = (at, extra) => ({ type: 'data_network', at, ...extra })
const jack = (role, at, extra) => ({ type: 'audio_line', role, plug: 'jack_6', at, ...extra })
const instrument = (at, facing = 'right') => ({ kilos: 3.6, grips: 0.4, ports: [jack('out', at, { facing })] })

// The weight of what is here already, what it draws in watts, and where its ports are. dark is what its lit textures look like
// without power
const KNOWN = {
  monitor: { kilos: 14, grips: 0.45, draws: 70, dark: { screen_terminal: 'plastic_black' }, ports: [mains([-0.1, 0.16, -0.22]), { type: 'data_analogue_display', at: [0.08, 0.17, -0.22], facing: 'back' }] },
  computer: {
    kilos: 21, grips: 0.45, draws: 180, dark: { screen_terminal: 'plastic_black' }, inside: [['data_usb', 'data_network'], ['data_usb', 'data_serial']],
    ports: [mains([-0.18, 0.07, -0.21]), usb([-0.1, 0.04, -0.21], { count: 4, rows: 2, step: [0.026, 0, 0], row: [0, 0.026, 0], facing: 'back' }), network([-0.02, 0.06, -0.21], { facing: 'back' }), { type: 'data_serial', at: [0.06, 0.1, -0.21], facing: 'back' }, { type: 'data_analogue_display', role: 'out', at: [0.06, 0.05, -0.21], facing: 'back' }, { type: 'audio_line', role: 'out', plug: 'jack_3', at: [0.13, 0.05, -0.21], facing: 'back' }, { type: 'data_slot_sd', role: 'in', at: [0.21, 0.05, 0.21] }],
  },
  server_rack: { kilos: 310, grips: 0.6, draws: 1400, dark: { server_rack: 'metal_plate_dark' }, ports: [mains([-0.24, 0.12, -0.4], { count: 2, step: [0.06, 0, 0] })] },
  speaker: { kilos: 13, grips: 0.55, ports: [{ type: 'audio_amped', role: 'in', plug: 'post', at: [0, 0.3, -0.17], facing: 'back' }] },
  guitar_amplifier: { kilos: 19, grips: 0.55, draws: 65, dark: { lamp_tail_on: 'lamp_tail' }, inside: [['audio_line', 'audio_amped']], ports: [jack('in', [-0.235, 0.45, 0.133]), mains([0.2, 0.1, -0.128]), { type: 'audio_amped', role: 'out', plug: 'jack_6', at: [-0.2, 0.1, -0.128], facing: 'back' }] },
  generator: { kilos: 340, grips: 0.6, ports: [socket([0.5, 0.4, 0.4], { count: 2, step: [0.09, 0, 0], amps: 16, fuse: 16 })] },
  solar_array: { kilos: 46, grips: 0.6, ports: [{ type: 'power_dc', role: 'out', plug: 'terminal', volts: 48, amps: 12, at: [0, 0.4, -0.05], facing: 'back' }] },
  till: { kilos: 11, grips: 0.5, draws: 45, dark: { till_screen: 'plastic_black' }, inside: [['data_usb', 'data_network']], ports: [mains([-0.14, 0.05, -0.2]), usb([-0.04, 0.05, -0.2], { count: 2, step: [0.028, 0, 0], facing: 'back' }), network([0.06, 0.05, -0.2], { facing: 'back' }), { type: 'data_serial', at: [0.13, 0.05, -0.2], facing: 'back' }] },
  card_reader: { kilos: 0.35, grips: 0.6, draws: 2.5, dark: { card_reader: 'plastic_black' }, ports: [{ type: 'data_usb', plug: 'usb_c', volts: [4.5, 20], at: [0, 0.006, -0.03], facing: 'back' }] },
  jukebox: { kilos: 150, grips: 0.5, draws: 280, ports: [mains([0.3, 0.12, -0.25]), { type: 'audio_amped', role: 'out', plug: 'post', at: [0.1, 0.12, -0.25], count: 2, step: [0.05, 0, 0], facing: 'back' }] },
  photocopier: { kilos: 95, grips: 0.15, draws: 900, dark: { screen_chart: 'plastic_black' }, ports: [mains([-0.2, 0.2, -0.3]), network([0.1, 0.2, -0.3], { facing: 'back' }), { type: 'data_usb', plug: 'usb_b', at: [0.16, 0.2, -0.3], facing: 'back' }] },
  fridge: { kilos: 68, grips: 0.45, draws: 120, ports: [mains([0.22, 0.14, -0.31])] },
  lamp_desk: { kilos: 1.6, draws: 9, dark: { light_bulb: 'plastic_white' }, ports: [mains([0, 0.015, -0.1], { plug: 'iec_c7' })] },
  lamp_table: { kilos: 2.4, draws: 12, dark: { lamp_shade: 'linen_natural' }, ports: [mains([0, 0.018, -0.09], { plug: 'iec_c7' })] },
  lamp_floor: { kilos: 6.5, draws: 15, dark: { lamp_shade: 'linen_natural' }, ports: [mains([0, 0.016, -0.15], { plug: 'iec_c7' })] },
  piano_grand_digital: { kilos: 118, grips: 0.5, draws: 90, dark: { screen_scanner: 'plastic_black', lamp_turn_on: 'lamp_turn' }, ports: [mains([-0.55, 0.64, 0.3], { facing: 'down' }), jack('out', [-0.45, 0.64, 0.3], { count: 2, step: [0.04, 0, 0], facing: 'down' }), { type: 'data_usb', plug: 'usb_b', at: [-0.32, 0.64, 0.3], facing: 'down' }] },
  piano_electric_tines: { kilos: 64, grips: 0.5, draws: 25, dark: { lamp_tail_on: 'lamp_tail' }, ports: [mains([-0.3, 0.65, -0.27]), jack('out', [-0.2, 0.65, -0.27], { facing: 'back' })] },
  // Where the jack is depends on the body
  guitar_electric_double: instrument([0.128, 0.052, 0.047], 'front'), guitar_electric_single: instrument([0.158, 0.085, 0.022]), guitar_electric_carved: instrument([0.162, 0.085, 0.025]), guitar_electric_hollow: instrument([0.2, 0.1, 0.023]), guitar_electric_vee: instrument([0.178, 0.125, 0.022]),
}
KNOWN.piano_grand_digital_white = KNOWN.piano_grand_digital
const stage = lift => ({ kilos: 24, grips: 0.5, draws: 14, dark: { screen_scanner: 'plastic_black', lamp_tail_on: 'lamp_tail' }, ports: [{ type: 'power_dc', plug: 'barrel', volts: [9, 15], at: [-0.4, 0.69 + lift, -0.17], facing: 'back' }, jack('out', [-0.3, 0.69 + lift, -0.17], { count: 2, step: [0.04, 0, 0], facing: 'back' }), { type: 'data_usb', plug: 'usb_b', at: [-0.18, 0.69 + lift, -0.17], facing: 'back' }] })
Object.assign(KNOWN, { piano_electric: stage(0), piano_electric_standing: stage(0.27) })

// The hole that a plug goes into, proud of the surface by a hair
const hole = ({ plugs: [plug], at: [x, y, z], way }, bone) => {
  const { size: [w, h], round } = PLUGS[plug], [a, b] = round ? [w * 1.5, w * 1.5] : [w * 1.15, h * 1.2], k = way.findIndex(Boolean), size = k === 0 ? [0.003, b, a] : k === 1 ? [a, 0.003, b] : [a, b, 0.003]
  return box('plastic_black', size, [x, y - size[1] / 2, z], { tile: 0.2, shadow: false, ...(bone && { bone }) })
}
const bezel = (texture, w, h, at) => box(texture, [w, h, 0.004], at, { tile: 0.3 })

export function wiring({ kind, prop, props }) {
  for (const [name, { parts, ...more }] of Object.entries(KNOWN)) {
    const made = props[name], own = portsOf(more)
    Object.assign(made, more)
    made.parts = [...made.parts, ...Object.values(own).map(p => hole(p, made.rig && 'body'))]
  }
  // plain leaves the holes to the texture
  const make = (name, parts, { plain, ...more }) => {
    prop(name, parts, plain ? [] : Object.values(portsOf(more)).map(p => hole(p)))
    Object.assign(props[name], more)
  }
  kind('wiring')
  // On a wall, so nothing takes them along. They stand with their backs to it
  make('socket_wall', [-0.045, 0.045].map(x => box('plastic_white', [0.088, 0.088, 0.012], [x, -0.044, 0.006], { faces: { front: 'socket_plate' }, tile: 0.2 })), { plain: true, fixed: true, ports: [socket([-0.045, 0, 0.012], { count: 2, step: [0.09, 0, 0], fuse: 32 })] })
  make('socket_network', [box('plastic_white', [0.088, 0.088, 0.01], [0, -0.044, 0.005], { tile: 0.2 })], { fixed: true, inside: [], ports: [network([-0.018, 0, 0.01], { count: 2, step: [0.036, 0, 0] })] })
  // All that hangs on it goes through one fuse, which is what makes a chain of these a bad idea
  make('extension_lead', [box('plastic_white', [0.36, 0.034, 0.062], [0, 0.002, 0], { tile: 0.3 }), range(0, 4).map(i => panel('socket_plate', [0.056, 0.056], [-0.115 + i * 0.075, 0.0365, 0.028], { turn: [-90, 0, 0] })), ball('lamp_tail_on', 0.005, [0.165, 0.034, 0], { rings: 4, sides: 6 })], {
    plain: true, kilos: 0.5, grips: 0.5, dark: { lamp_tail_on: 'lamp_tail' }, inside: [['power_ac', 'power_ac']], ports: [mains([0.18, 0.02, 0], { facing: 'right', fuse: 13 }), socket([-0.115, 0.036, 0], { count: 4, step: [0.075, 0, 0], facing: 'up' })],
  })
  make('power_adaptor', [box('plastic_black', [0.05, 0.03, 0.1], [0, 0, 0], { tile: 0.2, taper: [0.94, 0.96] }), ball('lamp_turn_on', 0.003, [0, 0.03, 0.03], { rings: 4, sides: 6 })], { kilos: 0.25, inside: [['power_ac', 'power_dc']], ports: [mains([0, 0.015, -0.05], { plug: 'iec_c7' }), { type: 'power_dc', role: 'out', plug: 'barrel', volts: 12, amps: 3, fuse: 3, at: [0, 0.015, 0.05] }] })
  // Makes the mains out of what a solar array gives
  make('power_inverter', [box('metal_brushed', [0.34, 0.12, 0.26], [0, 0.01, 0], { tile: 0.4 }), range(0, 8).map(i => box('metal_plate_dark', [0.3, 0.008, 0.012], [0, 0.13, -0.1 + i * 0.028], { tile: 0.3 })), bezel('label_voltage', 0.06, 0.06, [-0.12, 0.04, 0.131]), ball('lamp_turn_on', 0.005, [-0.05, 0.1, 0.13], { rings: 4, sides: 6 })], { kilos: 6, inside: [['power_dc', 'power_ac']], ports: [{ type: 'power_dc', role: 'in', plug: 'terminal', volts: [40, 60], at: [0, 0.07, -0.13], facing: 'back' }, socket([0.05, 0.065, 0.13], { count: 2, step: [0.075, 0, 0], amps: 4, fuse: 4 })] })
  const lights = (count, at, step, y) => range(0, count).map(i => box('lamp_turn_on', [0.004, 0.003, 0.002], [at + i * step, y, 0.101], { shadow: false, tile: 0.1 }))
  make('network_switch', [box('metal_plate_dark', [0.44, 0.044, 0.2], [0, 0.002, 0], { tile: 0.4 }), [-0.232, 0.232].map(x => box('metal_plate_dark', [0.024, 0.044, 0.003], [x, 0.002, 0.099])), lights(12, -0.105, 0.0178, 0.04)], {
    kilos: 2.8, grips: 0.4, draws: 22, sits: { type: 'rack_unit', takes: 1, at: [0, 0, 0.1] }, dark: { lamp_turn_on: 'lamp_turn' }, inside: [['data_network', 'data_network']],
    ports: [network([-0.105, 0.031, 0.1], { count: 24, rows: 2, step: [0.0178, 0, 0], row: [0, -0.017, 0] }), network([0.14, 0.024, 0.1], { count: 2, step: [0.024, 0, 0], plug: 'lc' }), mains([-0.16, 0.024, -0.1])],
  })
  make('network_router', [box('plastic_white', [0.22, 0.034, 0.15], [0, 0, 0], { tile: 0.3, taper: [0.97, 0.95] }), [-0.09, 0.09].map(x => tube('plastic_black', 0.005, 0.16, [x, 0.02, -0.08], { top: 0.004, sides: 6 })), range(0, 5).map(i => box('lamp_turn_on', [0.006, 0.002, 0.003], [-0.04 + i * 0.02, 0.034, 0.05], { shadow: false, tile: 0.1 }))], {
    kilos: 0.4, draws: 9, dark: { lamp_turn_on: 'lamp_turn' }, inside: [['data_network', 'data_network']], ports: [network([-0.03, 0.016, -0.075], { count: 5, step: [0.02, 0, 0], facing: 'back' }), { type: 'power_dc', plug: 'barrel', volts: [9, 15], at: [-0.075, 0.016, -0.075], facing: 'back' }],
  })
  // Upright, with its contacts down. It goes into a slot, so it needs no cable
  make('memory_card', [box('plastic_blue', [0.024, 0.032, 0.0021], [0, 0, 0], { tile: 0.1 }), box('plastic_white', [0.018, 0.014, 0.001], [0, 0.01, 0.0012], { tile: 0.1 })], { plain: true, kilos: 0.002, ports: [{ type: 'data_slot_sd', role: 'out', at: [0, 0, 0], facing: 'down' }] })
  racks(make, { mains, network, usb })
  for (const { ports = [] } of Object.values(props)) for (const { type } of ports) if (!TYPES[type]) throw new Error(`no type of port called ${type}`)
}
