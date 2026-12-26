// Computers that are meant to be looked at: the whole thing behind its own screen, or small enough to forget about.
// Round corners, one material, and as few lines as will do. Everything here is sealed, and has its ports at the back
import { range } from '../pixels.mjs'
import { box, panel, tube, ball, hull, lathe } from '../prop-lib.mjs'
import { portsOf } from '../../scripts/lib/ports.js'
import { bulge, hole, put, thin, usb } from './computers.mjs'

const UNLIT = { lamp_turn_on: 'lamp_turn' }, plain = { tile: 0.2 }
const inlet = (at, facing = 'back') => ({ type: 'power_ac', role: 'in', plug: 'iec_c7', volts: [100, 240], at, facing })
const usbC = (at, extra) => ({ type: 'data_usb', plug: 'usb_c', volts: 5, amps: 3, at, facing: 'back', ...extra })
const lan = at => ({ type: 'data_network', at, facing: 'back' }), hdmi = at => ({ type: 'data_digital_display', role: 'out', plug: 'hdmi', at, facing: 'back' }), jack = (at, facing = 'back') => ({ type: 'audio_line', role: 'out', plug: 'jack_3', at, facing })
// A rectangle with round corners, as points from -1 to 1 for a hull
const round = (w, h, r, n = 5) => [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].flatMap(([a, b, from]) => range(0, n + 1).map(i => {
  const t = ((from + (90 * i) / n) * Math.PI) / 180
  return [(a * (w / 2 - r) + Math.cos(t) * r) / (w / 2), (b * (h / 2 - r) + Math.sin(t) * r) / (h / 2)]
}))
// A slab that stands on its lower edge, r round at the corners and s along the edges, with its middle at z
export const slab = (texture, w, h, d, r, [x, y, z], { s = 0.001, ...extra } = {}) => hull(texture, [[-d / 2, w - s * 2, h - s * 2], [-d / 2 + s * 0.3, w - s * 0.6, h - s * 0.6], [-d / 2 + s, w, h], [d / 2 - s, w, h], [d / 2 - s * 0.3, w - s * 0.6, h - s * 0.6], [d / 2, w - s * 2, h - s * 2]], { at: [x, y + h / 2, z], outline: round(w, h, r), ...plain, ...extra })
// The same lying down: w wide, d deep and h high
export const block = (texture, w, d, h, r, [x, y, z], extra) => put(slab(texture, w, d, h, r, [0, -d / 2, 0], extra), [x, y + h / 2, z], [-90, 0, 0])
export const emblem = (size, at, turn = [0, 180, 0]) => put(panel('emblem_silver', [size, size], [0, -size / 2, 0], { shadow: false }), at, turn)

export function atelier({ kind, prop, props }) {
  const make = (name, shapes, more) => {
    const has = type => more.ports.some(p => p.type === type)
    prop(name, shapes, Object.values(portsOf(more)).map(p => hole(p)))
    Object.assign(props[name], { grips: 0.6, ...(has('data_network') && { inside: [['data_usb', 'data_network']] }), ...more })
  }
  const screen = (texture, size, off = 'screen_off_lcd') => ({ screens: [{ name: 'screen', texture, size, off }], dark: { [texture]: off, ...UNLIT } })

  kind('atelier')
  // ---- As thin as its own socket, on a foot cut from the same sheet. The chin is the colour it is sold by
  for (const tone of ['silver', 'blue', 'coral', 'sage', 'lilac']) {
    const body = `aluminium_${tone}`, w = 0.547, h = 0.362, y = 0.105, d = 0.0125
    make(`aio_slim_${tone}`, [
      slab(body, w, h, d, 0.011, [0, y, 0]), slab('pearl_white', w - 0.001, 0.312, 0.0012, 0.0105, [0, y + 0.0495, d / 2 + 0.0002], { s: 0.0003 }), panel('desktop_silk', [0.52, 0.2925], [0, y + 0.0595, d / 2 + 0.0012], { shadow: false }), ball('piano_black', 0.0016, [0, y + 0.3555, d / 2 - 0.0008], { rings: 4, sides: 6, shadow: false }),
      // The foot is one bent plate, with a hole for the leads to go through
      block(body, 0.148, 0.13, 0.0045, 0.004, [0, 0, 0.012]), slab(body, 0.148, 0.205, 0.0045, 0.003, [0, 0.002, -0.04], { turn: [8, 0, 0] }), put(tube('piano_black', 0.014, 0.0006, [0, 0, 0], { sides: 16, ...thin }), [0, 0.06, -0.0485], [-82, 0, 0]), emblem(0.042, [0, y + 0.25, -d / 2 - 0.0005]),
    ], { kilos: 4.5, draws: 60, ...screen('desktop_silk', [4480, 2520]), ports: [inlet([0.1, 0.19, -d / 2]), usbC([-0.16, 0.19, -d / 2], { count: 4, step: [0.02, 0, 0] }), lan([0.14, 0.19, -d / 2]), jack([-w / 2, 0.2, 0], 'left')] })
  }
  // ---- A large one for whoever draws for a living, in glass and silver with an arm that tilts
  make('aio_studio', [
    slab('aluminium_silver', 0.623, 0.363, 0.016, 0.009, [0, 0.135, 0]), slab('piano_black', 0.621, 0.361, 0.0012, 0.0085, [0, 0.136, 0.0082], { s: 0.0003 }), panel('desktop_silk', [0.597, 0.336], [0, 0.1485, 0.0092], { shadow: false }), emblem(0.05, [0, 0.38, -0.0085]),
    block('aluminium_silver', 0.2, 0.19, 0.007, 0.006, [0, 0, -0.02]), slab('aluminium_silver', 0.2, 0.33, 0.008, 0.005, [0, 0.003, -0.107]), box('aluminium_silver', [0.2, 0.012, 0.09], [0, 0.318, -0.062], plain), put(tube('aluminium_silver', 0.009, 0.2, [0, -0.1, 0], { sides: 12, ...plain }), [0, 0.324, -0.018], [0, 0, 90]),
    range(0, 40).map(i => box('piano_black', [0.004, 0.0012, 0.0006], [-0.195 + i * 0.01, 0.142, -0.0082], thin)),
  ], { kilos: 9.4, draws: 110, ...screen('desktop_silk', [5120, 2880]), ports: [inlet([0.22, 0.2, -0.008]), usbC([-0.26, 0.2, -0.008], { count: 4, step: [0.02, 0, 0] }), usb([-0.17, 0.2, -0.008], { count: 2, step: [0.024, 0, 0], facing: 'back' }), lan([0.17, 0.2, -0.008]), jack([0.14, 0.2, -0.008])] })
  // ---- 2002. Half a ball with a chrome arm out of the top, and the screen hangs in the air at the end of it
  make('aio_arm', [
    lathe('pearl_white', [[0.134, 0], [0.135, 0.008], ...range(1, 9).map(i => [Math.cos((i / 8) * 1.5708) * 0.135, 0.012 + Math.sin((i / 8) * 1.5708) * 0.118])], [0, 0, 0], { sides: 28, ...plain }), lathe('chrome', [[0.026, 0], [0.026, 0.004], [0.016, 0.009]], [0, 0.128, 0], { sides: 16, ...thin }), put(tube('chrome', 0.0075, 0.2, [0, 0, 0], { sides: 12, tile: 0.2 }), [0, 0.13, 0], [14, 0, 0]), ball('chrome', 0.013, [0, 0.31, 0.048], { rings: 8, sides: 12 }), put(tube('chrome', 0.0075, 0.04, [0, 0, 0], { sides: 10, ...thin }), [0, 0.323, 0.05], [90, 0, 0]),
    slab('acrylic_clear', 0.42, 0.283, 0.006, 0.014, [0, 0.18, 0.096], { shadow: false }), slab('pearl_white', 0.398, 0.261, 0.018, 0.01, [0, 0.191, 0.096]), slab('piano_black', 0.373, 0.236, 0.001, 0.003, [0, 0.2035, 0.1052], { s: 0.0003 }), panel('desktop_silk', [0.367, 0.23], [0, 0.2065, 0.106], { shadow: false }),
    // Discs go in at the front
    box('pearl_white', [0.14, 0.02, 0.006], [0, 0.026, 0.1305], plain), box('piano_black', [0.124, 0.0012, 0.0066], [0, 0.0355, 0.1306], thin), emblem(0.02, [0, 0.062, 0.1245], [-24, 0, 0]), ball('lamp_turn_on', 0.0022, [0.085, 0.02, 0.105], { rings: 4, sides: 6, shadow: false }),
  ], { kilos: 9.7, draws: 75, ...screen('desktop_silk', [1440, 900]), ports: [inlet([0.06, 0.03, -0.126]), usb([-0.07, 0.03, -0.124], { count: 2, step: [0.024, 0, 0], facing: 'back' }), lan([0, 0.03, -0.138]), jack([0.03, 0.03, -0.134])] })
  // ---- 1999. A drop of coloured plastic with everything in plain sight, and a handle that says pick me up
  for (const tone of ['teal', 'tangerine', 'grape']) {
    const shell = `shell_${tone}`, y = 0.205, skin = round(0.38, 0.37, 0.12, 6), [w, h] = [0.28, 0.21]
    make(`aio_bubble_${tone}`, [
      // Inside: the tube, its neck, and a cage of steel over the board
      hull('case_steel', [[-0.17, 0.05, 0.05, 0, 0.22], [-0.09, 0.07, 0.07, 0, 0.22], [0, 0.22, 0.18, 0, 0.225], [0.11, 0.29, 0.22, 0, 0.225]], { cut: 0.3, tile: 0.3 }), box('case_steel', [0.24, 0.07, 0.2], [0, 0.05, 0.02], { tile: 0.2 }), box('circuit_green', [0.2, 0.002, 0.14], [0, 0.122, -0.06], { tile: 0.1 }), ball('metal_copper', 0.05, [0, 0.17, -0.09], { rings: 6, sides: 10, squash: 0.9 }),
      hull('pearl_white', [[0.135, 0.378, 0.368, 0, y], [0.17, 0.368, 0.358, 0, y], [0.188, 0.34, 0.33, 0, y]], { outline: skin, ...plain }), slab('plastic_grey', w + 0.022, h + 0.022, 0.006, 0.012, [0, 0.129, 0.188], plain), slab('piano_black', w + 0.008, h + 0.008, 0.002, 0.008, [0, 0.136, 0.1912], { s: 0.0004 }), bulge('desktop_aqua', w, h, [0, 0.14, 0.2008], 0.005, 0.0035),
      [-1, 1].map(s => [put(tube('steel_honeycomb', 0.026, 0.003, [0, 0, 0], { sides: 16, ...thin }), [s * 0.098, 0.071, 0.187], [90, 0, 0]), put(tube(shell, 0.03, 0.0026, [0, 0, 0], { sides: 16, ...thin }), [s * 0.098, 0.071, 0.187], [90, 0, 0])]), box('piano_black', [0.126, 0.0014, 0.002], [0, 0.073, 0.1882], thin), emblem(0.022, [0, 0.094, 0.1894], [0, 0, 0]), put(tube('pearl_white', 0.008, 0.004, [0, 0, 0], { sides: 12, ...thin }), [0.135, 0.107, 0.184], [90, 0, 0]), ball('lamp_turn_on', 0.002, [0.135, 0.105, 0.188], { rings: 4, sides: 6, shadow: false }),
      hull(shell, [[-0.21, 0.06, 0.07, 0, 0.222], [-0.2, 0.13, 0.15, 0, 0.22], [-0.16, 0.22, 0.24, 0, 0.215], [-0.07, 0.32, 0.325, 0, 0.21], [0.04, 0.372, 0.364, 0, y], [0.137, 0.38, 0.37, 0, y]], { outline: skin, smooth: 1, ...plain }),
      // The handle is half a ring that lies along the slope of the back
      put(lathe('pearl_white', range(0, 9).map(i => [0.062 + Math.cos((i / 8) * 6.2832) * 0.009, Math.sin((i / 8) * 6.2832) * 0.009]), [0, 0, 0], { sides: 16, arc: 180, open: 'both', ...plain }), [0, 0.345, -0.085], [-28, 0, 0]),
      box('pearl_white', [0.2, 0.05, 0.16], [0, 0, -0.07], { ...plain, taper: [1.1, 1.05] }), box('pearl_white', [0.24, 0.028, 0.14], [0, 0, 0.09], { ...plain, taper: [1.08, 1.05] }),
    ], { kilos: 15.5, draws: 80, ...screen('desktop_aqua', [1024, 768], 'screen_off_tube'), ports: [inlet([0.07, 0.028, -0.152]), usb([-0.075, 0.028, -0.152], { count: 2, step: [0.024, 0, 0], facing: 'back' }), lan([-0.012, 0.028, -0.152]), jack([0.02, 0.028, -0.152])] })
  }

  // ---- Small ones, to go with whatever screen is there
  for (const tone of ['silver', 'graphite']) make(`mini_${tone}`, [
    tube('piano_black', 0.054, 0.006, [0, 0, 0], { sides: 28, tile: 0.2 }), block(`aluminium_${tone}`, 0.127, 0.127, 0.045, 0.028, [0, 0.005, 0], { s: 0.002 }), emblem(0.04, [0, 0.0506, 0], [-90, 0, 0]), ball('lamp_turn_on', 0.0014, [0.032, 0.0165, 0.0628], { rings: 4, sides: 6, shadow: false }),
  ], { kilos: 0.7, draws: 28, dark: UNLIT, ports: [inlet([0.034, 0.026, -0.0635]), hdmi([0.008, 0.026, -0.0635]), lan([-0.012, 0.026, -0.0635]), usbC([-0.032, 0.026, -0.0635]), usbC([-0.03, 0.026, 0.0635], { count: 2, step: [0.018, 0, 0], facing: 'front' }), jack([0.018, 0.026, 0.0635], 'front')] })
  // Taller, with its breath coming out behind
  const dot = { ...thin, faces: { top: null, bottom: null, left: null, right: null } }
  make('mini_studio', [
    tube('piano_black', 0.088, 0.005, [0, 0, 0], { sides: 32, tile: 0.2 }), block('aluminium_silver', 0.197, 0.197, 0.091, 0.034, [0, 0.004, 0], { s: 0.0025 }), emblem(0.06, [0, 0.0956, 0], [-90, 0, 0]), ball('lamp_turn_on', 0.0016, [0.056, 0.026, 0.0978], { rings: 4, sides: 6, shadow: false }), range(0, 5).map(j => range(0, 24).map(i => box('piano_black', [0.003, 0.003, 0.0005], [-0.0575 + i * 0.005, 0.058 + j * 0.0062, -0.0987], dot))), box('piano_black', [0.028, 0.003, 0.0006], [0.02, 0.026, 0.0986], thin),
  ], { kilos: 2.7, draws: 90, dark: UNLIT, ports: [inlet([0.03, 0.03, -0.0985]), usbC([-0.06, 0.03, -0.0985], { count: 3, step: [0.016, 0, 0] }), lan([0.055, 0.03, -0.0985]), hdmi([0.002, 0.03, -0.0985]), usbC([-0.05, 0.028, 0.0985], { count: 2, step: [0.018, 0, 0], facing: 'front' })] })
  // A cube that hangs in a block of clear plastic, with the discs going in at the top like bread
  make('mini_cube', [
    block('pearl_white', 0.17, 0.17, 0.17, 0.012, [0, 0.055, 0], { s: 0.003 }), box('piano_black', [0.124, 0.0012, 0.003], [0, 0.2252, 0.03], thin), range(0, 7).map(j => range(0, 10).map(i => box('piano_black', [0.005, 0.0004, 0.005], [-0.045 + i * 0.01, 0.2252, -0.05 + j * 0.01], { ...thin, faces: { front: null, back: null, left: null, right: null, bottom: null } }))), emblem(0.034, [0, 0.12, 0.0856], [0, 0, 0]), ball('lamp_turn_on', 0.002, [0.06, 0.2245, 0.05], { rings: 4, sides: 6, shadow: false }),
    block('acrylic_clear', 0.196, 0.196, 0.222, 0.014, [0, 0, 0], { shadow: false }),
  ], { kilos: 6.4, draws: 65, dark: UNLIT, ports: [inlet([0.05, 0.085, -0.085]), hdmi([0.02, 0.085, -0.085]), lan([-0.006, 0.085, -0.085]), usb([-0.06, 0.085, -0.085], { count: 2, step: [0.024, 0, 0], facing: 'back' })] })
  // A tower in the same spirit: a block of holes in a frame of round bar, to be pushed about on a studio floor
  make('tower_lattice', [
    slab('aluminium_silver', 0.2, 0.45, 0.43, 0.02, [0, 0.035, 0], { s: 0.002 }), [0, 180].map(a => put(panel('lattice_silver', [0.18, a ? 0.2 : 0.43], [0, 0, 0], { tile: 0.05, shadow: false }), [0, a ? 0.275 : 0.045, a ? -0.2156 : 0.2156], [0, a, 0])), emblem(0.07, [-0.1006, 0.27, 0], [0, -90, 0]), emblem(0.07, [0.1006, 0.27, 0], [0, 90, 0]),
    [-1, 1].flatMap(s => [-1, 1].map(k => tube('chrome', 0.011, 0.52, [s * 0.086, 0, k * 0.2], { sides: 12, tile: 0.2 }))), [-1, 1].map(k => put(tube('chrome', 0.011, 0.172, [0, -0.086, 0], { sides: 12, tile: 0.2 }), [0, 0.52, k * 0.2], [0, 0, 90])), [-1, 1].flatMap(s => [-1, 1].map(k => ball('chrome', 0.0112, [s * 0.086, 0.5088, k * 0.2], { rings: 6, sides: 12 }))), ball('lamp_turn_on', 0.002, [0.05, 0.484, 0.16], { rings: 4, sides: 6, shadow: false }),
  ], { kilos: 18, draws: 260, dark: UNLIT, ports: [{ ...inlet([0.05, 0.11, -0.215]), plug: 'iec_c13' }, usbC([-0.06, 0.2, -0.215], { count: 4, step: [0.02, 0, 0] }), lan([-0.05, 0.15, -0.215]), hdmi([-0.02, 0.15, -0.215])] })

  // ---- To go in front of them
  const lead = at => ({ ports: [{ type: 'data_usb', plug: 'usb_c', volts: [4.5, 5.5], at, facing: 'back' }] })
  for (const [tone, body, shell] of [['white', 'aluminium_silver', 'pearl_white'], ['black', 'aluminium_graphite', 'piano_black']]) {
    make(`keyboard_slim_${tone}`, [block(body, 0.279, 0.115, 0.004, 0.01, [0, 0.004, 0], { s: 0.0006 }), put(tube(body, 0.0045, 0.26, [0, -0.13, 0], { sides: 10, ...plain }), [0, 0.0045, -0.048], [0, 0, 90]), put(panel(`keys_slim_${tone}`, [0.27, 0.104], [0, 0, 0], { shadow: false }), [0, 0.0084, 0.054], [-90, 0, 0])], { kilos: 0.24, draws: 0.3, ...lead([0, 0.006, -0.0575]) })
    make(`mouse_slim_${tone}`, [hull(shell, [[-0.0565, 0.03, 0.004, 0, 0.005], [-0.054, 0.048, 0.01, 0, 0.0075], [-0.03, 0.056, 0.018, 0, 0.0115], [0.012, 0.057, 0.0205, 0, 0.0127], [0.044, 0.053, 0.013, 0, 0.009], [0.0545, 0.046, 0.007, 0, 0.006], [0.0565, 0.03, 0.003, 0, 0.0045]], { outline: 'round', smooth: 2, ...plain }), box(body, [0.048, 0.003, 0.1], [0, 0.0005, 0], plain)], { kilos: 0.1, draws: 0.2, ...lead([0, 0.005, -0.0555]) })
  }
}
