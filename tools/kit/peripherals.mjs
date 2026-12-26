// What is plugged into a computer: things to play, talk, listen, print and save with, from the 90s on. Keyboards and mice of a
// whole computer are in computers.mjs and atelier.mjs
import { range } from '../pixels.mjs'
import { ball, box, hull, lathe, panel, tube } from '../prop-lib.mjs'
import { portsOf } from '../../scripts/lib/ports.js'
import { block, slab } from './atelier.mjs'
import { hole, put, thin, usb } from './computers.mjs'

const UNLIT = { lamp_turn_on: 'lamp_turn', light_strip_lit: 'light_strip_dark', fan_ring_lit: 'fan_ring_dark', keys_note_lit: 'keys_note_black' }
const fine = { tile: 0.2 }, TAU = Math.PI * 2
// What takes its power from the computer
const lead = (at, facing = 'back') => ({ type: 'data_usb', plug: 'usb_b', volts: [4.5, 5.5], at, facing }), line = (role, at, facing = 'back') => ({ type: 'audio_line', role, plug: 'jack_3', at, facing }), mains = at => ({ type: 'power_ac', role: 'in', plug: 'iec_c7', volts: [100, 240], at, facing: 'back' })
// A ring lying down, and a part of one
const hoop = (texture, r, t, extra) => lathe(texture, range(0, 9).map(i => [r + Math.cos((i / 8) * TAU) * t, Math.sin((i / 8) * TAU) * t]), [0, 0, 0], { sides: 24, open: 'both', ...fine, ...extra })
const button = (texture, r, [x, y, z], h = 0.0025, extra) => tube(texture, r, h, [x, y, z], { sides: 10, top: r * 0.9, ...thin, ...extra })
const flat = (texture, w, d, at, turn = 0) => put(panel(texture, [w, d], [0, -d / 2, 0], { shadow: false }), at, [-90, turn, 0])

export function peripherals({ kind, prop, props }) {
  kind('peripheral')
  const make = (name, shapes, { ports = [], ...more }) => {
    prop(name, shapes, Object.values(portsOf({ ports })).map(p => hole(p)))
    Object.assign(props[name], { grips: 0.6, dark: UNLIT, sits: { type: 'goods', is: name }, ports, ...more })
  }
  const CROSS = ['plastic_green', 'plastic_red', 'plastic_blue', 'plastic_yellow']
  const four = (x, y, z, gap, r) => CROSS.map((tone, i) => button(tone, r, [x + Math.sin((i * Math.PI) / 2) * gap, y, z + Math.cos((i * Math.PI) / 2) * gap]))

  // ---- To play with. 1995: one stick, two red buttons, two wheels to set it straight
  make('joystick_classic', [
    box('plastic_black', [0.12, 0.04, 0.13], [0, 0.003, 0], { ...fine, taper: [0.86, 0.86] }), lathe('rubber', [[0.032, 0], [0.026, 0.008], [0.028, 0.012], [0.02, 0.02], [0.022, 0.024], [0.013, 0.034]], [0, 0.043, 0.008], { sides: 14, ...fine }),
    put([tube('plastic_black', 0.0105, 0.06, [0, 0, 0], { sides: 10, ...thin }), hull('plastic_black', [[0.05, 0.026, 0.028], [0.07, 0.03, 0.034], [0.1, 0.028, 0.032], [0.122, 0.032, 0.036], [0.132, 0.022, 0.026]], { outline: 'round', smooth: 1, turn: [-90, 0, 0], ...fine }), button('plastic_red', 0.008, [0, 0.132, 0]), box('plastic_red', [0.01, 0.02, 0.008], [0, 0.098, -0.02], thin)], [0, 0.06, 0.008], [-4, 0, 0]),
    button('plastic_red', 0.012, [-0.036, 0.043, 0.046], 0.005), [[0.046, -0.02], [0.046, 0.006]].map(([x, z]) => box('plastic_grey', [0.006, 0.006, 0.018], [x, 0.04, z], thin)), [-1, 1].flatMap(s => [-1, 1].map(k => tube('rubber', 0.008, 0.003, [s * 0.048, 0, k * 0.052], { sides: 8, ...thin }))),
  ], { kilos: 0.42, draws: 0.2, ports: [lead([0, 0.016, -0.0635])] })
  // A whole cockpit's worth: a grip for the hand, a hat for the thumb and a throttle for the other one
  make('joystick_flight', [
    hull('plastic_black', [[-0.11, 0.15, 0.03, 0, 0.018], [-0.1, 0.18, 0.04, 0, 0.022], [0.05, 0.2, 0.046, 0, 0.025], [0.1, 0.18, 0.03, 0, 0.018], [0.112, 0.15, 0.02, 0, 0.013]], { cut: 0.3, ...fine }), box('case_silver', [0.12, 0.002, 0.006], [0, 0.046, 0.066], thin),
    lathe('rubber', [[0.042, 0], [0.034, 0.008], [0.036, 0.013], [0.026, 0.022], [0.028, 0.027], [0.017, 0.038]], [0.018, 0.046, -0.01], { sides: 16, ...fine }),
    put([
      hull('plastic_black', [[0, 0.05, 0.062, 0, 0.004], [0.012, 0.056, 0.07, 0, 0.004], [0.022, 0.036, 0.046], [0.06, 0.038, 0.05], [0.1, 0.036, 0.048], [0.135, 0.046, 0.056, 0.004, -0.004], [0.165, 0.05, 0.052, 0.006, -0.008], [0.178, 0.034, 0.034, 0.006, -0.01]], { outline: 'round', smooth: 2, turn: [-90, 0, 0], ...fine }),
      // The head leans toward whoever flies, with a hat and four buttons on it
      put([tube('plastic_grey', 0.01, 0.004, [0, 0, 0], { sides: 8, ...thin }), ball('rubber', 0.005, [0, 0.003, 0], { rings: 4, sides: 8, ...thin })], [0.004, 0.174, 0.014], [26, 0, 0]), [[-0.012, 0.158], [0.02, 0.158], [-0.01, 0.143], [0.018, 0.143]].map(([x, y], i) => put(button(i ? 'plastic_grey' : 'plastic_red', 0.0048, [0, 0, 0], 0.004), [x, y, 0.03], [80, 0, 0])), put(box('plastic_red', [0.013, 0.03, 0.01], [0, 0, 0], thin), [0.003, 0.118, -0.026], [-12, 0, 0]),
    ], [0.018, 0.078, -0.01], [-6, 0, 0]),
    // Throttle, and what else a pilot needs at the foot of it
    box('piano_black', [0.012, 0.002, 0.07], [-0.07, 0.0465, -0.02], thin), put([box('case_silver', [0.008, 0.04, 0.006], [0, 0, 0], thin), box('plastic_black', [0.03, 0.018, 0.02], [0, 0.036, 0], { ...fine, taper: [0.9, 0.8] })], [-0.07, 0.046, -0.03], [-18, 0, 0]), range(0, 6).map(i => button('plastic_grey', 0.0065, [-0.055 + (i % 3) * 0.02, 0.0405, 0.074 + Math.floor(i / 3) * 0.017], 0.005)), box('lamp_turn_on', [0.02, 0.0012, 0.003], [0.05, 0.0425, 0.078], thin),
  ], { kilos: 1.05, draws: 0.5, ports: [lead([0, 0.02, -0.1115])] })
  make('gamepad_grey', [block('plastic_grey', 0.145, 0.062, 0.017, 0.0305, [0, 0, 0], { s: 0.003 }), block('plastic_beige', 0.07, 0.05, 0.0006, 0.006, [0, 0.0168, 0], { s: 0.0002 }), box('plastic_black', [0.024, 0.0026, 0.0078], [-0.045, 0.0165, 0], thin), box('plastic_black', [0.0078, 0.0026, 0.024], [-0.045, 0.0165, 0], thin), four(0.045, 0.0165, 0, 0.0118, 0.0052), [-0.008, 0.01].map(x => box('rubber', [0.011, 0.002, 0.004], [x, 0.017, 0.004], { ...thin, turn: [0, 32, 0] })), [-1, 1].map(s => box('plastic_grey', [0.04, 0.008, 0.008], [s * 0.044, 0.006, -0.028], fine))], { kilos: 0.11, draws: 0.1, ports: [lead([0, 0.0085, -0.031])] })
  for (const [tone, body, trim] of [['black', 'plastic_black', 'case_steel'], ['white', 'pearl_white', 'plastic_grey'], ['red', 'plastic_red', 'case_black']]) make(`gamepad_${tone}`, [
    // Two handles that swell out of one body
    hull(body, [[-0.036, 0.08, 0.018, 0, 0.034], [-0.028, 0.118, 0.032, 0, 0.032], [0, 0.146, 0.037, 0, 0.0305], [0.02, 0.134, 0.032, 0, 0.03], [0.03, 0.09, 0.02, 0, 0.031]], { outline: 'round', smooth: 2, ...fine }), [-1, 1].map(s => put(hull(body, [[-0.012, 0.044, 0.03, 0, 0.002], [0.012, 0.045, 0.034], [0.04, 0.038, 0.032, 0, -0.004], [0.066, 0.028, 0.025, 0, -0.009], [0.078, 0.013, 0.012, 0, -0.011]], { outline: 'round', smooth: 2, ...fine }), [s * 0.05, 0.028, 0.004], [4, s * 16, 0])),
    [[-0.047, -0.012], [0.024, 0.014]].map(([x, z]) => [tube('piano_black', 0.0125, 0.001, [x, 0.0468, z], { sides: 14, ...thin }), tube('rubber', 0.005, 0.009, [x, 0.0465, z], { sides: 8, ...thin }), tube('rubber', 0.0082, 0.003, [x, 0.0545, z], { top: 0.0088, sides: 12, ...thin })]),
    tube(trim, 0.0125, 0.002, [-0.024, 0.0462, 0.014], { sides: 14, ...thin }), box('plastic_black', [0.019, 0.0026, 0.0062], [-0.024, 0.0475, 0.014], thin), box('plastic_black', [0.0062, 0.0026, 0.019], [-0.024, 0.0475, 0.014], thin), four(0.047, 0.0462, -0.012, 0.0105, 0.0045), tube('lamp_turn_on', 0.0065, 0.0012, [0, 0.0485, -0.015], { sides: 12, ...thin }), [-0.013, 0.013].map(x => button(trim, 0.0026, [x, 0.0485, -0.002], 0.001)), [-1, 1].map(s => [box(trim, [0.036, 0.008, 0.01], [s * 0.045, 0.034, -0.0345], { ...fine, turn: [0, s * -14, 0] }), box(trim, [0.02, 0.014, 0.014], [s * 0.046, 0.018, -0.034], { ...fine, taper: [1, 0.6] })]),
  ], { kilos: 0.25, draws: 0.5, ports: [{ ...lead([0, 0.033, -0.0365]), plug: 'usb_c' }] })
  // A wheel that clamps to a desk, and what the feet do
  make('wheel_racing', [
    hull('plastic_black', [[-0.13, 0.1, 0.07, 0, 0.06], [-0.11, 0.14, 0.1, 0, 0.065], [0.03, 0.15, 0.11, 0, 0.066], [0.055, 0.11, 0.09, 0, 0.075]], { cut: 0.4, ...fine }), box('plastic_black', [0.2, 0.014, 0.12], [0, 0, -0.04], fine), [-0.055, 0.055].map(x => tube('case_silver', 0.012, 0.014, [x, 0.012, 0.02], { sides: 10, ...thin })), put(tube('case_steel', 0.026, 0.05, [0, 0, 0], { sides: 16, ...fine }), [0, 0.095, 0.05], [78, 0, 0]),
    // Leather round the rim with a yellow band at the top, three spokes, buttons and a paddle for each hand
    put([
      hoop('leather_black', 0.125, 0.0135, { sides: 32 }), box('plastic_yellow', [0.03, 0.0285, 0.0285], [0, -0.01425, -0.125], thin), [90, 180, -90].map(a => box('case_silver', [0.034, 0.005, 0.09], [Math.sin((a * Math.PI) / 180) * 0.072, -0.003, -Math.cos((a * Math.PI) / 180) * 0.072], { ...fine, turn: [0, a, 0] })), tube('piano_black', 0.036, 0.012, [0, -0.004, 0], { sides: 20, ...fine }), tube('plastic_red', 0.014, 0.002, [0, 0.008, 0], { sides: 14, ...thin }),
      [-1, 1].map(s => [0, 1, 2].map(i => button(['plastic_red', 'plastic_blue', 'plastic_green'][i], 0.005, [s * 0.052, 0.002, -0.011 + i * 0.011], 0.003))), [-1, 1].map(s => box('case_steel', [0.05, 0.003, 0.026], [s * 0.074, -0.016, -0.016], thin)),
    ], [0, 0.145, 0.1], [78, 0, 0]),
  ], { kilos: 2.6, draws: 18, ports: [lead([0.03, 0.05, -0.13]), mains([-0.03, 0.05, -0.13])] })
  make('pedals_racing', [
    box('plastic_black', [0.36, 0.02, 0.24], [0, 0, 0], { ...fine, taper: [0.97, 0.94] }), box('rubber_studs', [0.33, 0.003, 0.09], [0, 0.0195, 0.06], { tile: 0.1 }), box('plastic_black', [0.34, 0.06, 0.06], [0, 0.015, -0.085], { ...fine, taper: [1, 0.5] }),
    [[-0.11, 0.06], [0, 0.07], [0.11, 0.05]].map(([x, w]) => put([box('case_steel', [0.014, 0.11, 0.008], [0, 0, 0], thin), box('case_silver', [w, 0.07, 0.006], [0, 0.07, 0.006], fine), range(0, 6).map(i => tube('piano_black', 0.004, 0.001, [(i % 2 ? 1 : -1) * w * 0.22, 0.085 + Math.floor(i / 2) * 0.018, 0.0092], { sides: 7, turn: [90, 0, 0], ...thin }))], [x, 0.03, -0.03], [-28, 0, 0])),
  ], { kilos: 2.2, draws: 0.5, ports: [lead([0, 0.03, -0.117])] })

  // ---- To listen and to talk. A band over the head with a cup at each end, upright as on a stand
  const headset = (name, { shell, band = shell, cushion = 'leather_black', r = 0.043, deep = 0.034, boom, ring, more }) => make(name, [
    put(hoop(band, 0.084, 0.0075, { arc: 188, sides: 22 }), [0, 0.095, 0], [-90, 0, 0]), put(hoop(cushion, 0.077, 0.0085, { arc: 110, sides: 14 }), [0, 0.095, 0], [-90, 0, 0]), [-1, 1].map(s => [box('case_steel', [0.004, 0.05, 0.012], [s * 0.086, 0.062, 0], thin), put([tube(shell, r, deep * 0.55, [0, 0, 0], { top: r * 0.82, sides: 20, ...fine }), tube(cushion, r * 1.02, deep * 0.5, [0, -deep * 0.5, 0], { sides: 20, ...fine }), ring ? put(panel('fan_ring_lit', [r * 1.5, r * 1.5], [0, -r * 0.75, 0], { shadow: false }), [0, deep * 0.56, 0], [-90, 0, 0]) : tube('case_silver', r * 0.34, 0.001, [0, deep * 0.55, 0], { sides: 12, ...thin })], [s * 0.083, r * 1.02, 0], [0, 0, -s * 90])]),
    // The microphone comes from the left cup to the mouth
    boom && [put(tube('rubber', 0.0028, 0.11, [0, 0, 0], { sides: 6, ...thin }), [-0.092, 0.036, 0.016], [78, 22, 0]), ball('rubber', 0.0095, [-0.052, 0.046, 0.117], { rings: 6, sides: 8, tile: 0.05 })],
  ], { kilos: 0.28, draws: 1, ...more })
  headset('headset_gaming', { shell: 'plastic_black', boom: true, ring: true, more: { kilos: 0.34, ports: [{ ...lead([-0.083, 0.0005, 0.01], 'down'), plug: 'usb_c' }] } })
  headset('headset_office', { shell: 'plastic_grey', band: 'plastic_black', cushion: 'leather_black', r: 0.031, deep: 0.026, boom: true, more: { kilos: 0.13, draws: 0, ports: [line('in', [-0.083, 0.0005, 0.008], 'down')] } })
  headset('headphones_studio', { shell: 'aluminium_graphite', band: 'aluminium_silver', r: 0.045, deep: 0.04, more: { kilos: 0.31, draws: 0, ports: [line('in', [-0.083, 0.0005, 0.008], 'down')] } })
  // Beige boxes that buzz, one for each side of a tube
  make('speakers_beige', [-1, 1].map(s => [box('plastic_beige', [0.09, 0.19, 0.1], [s * 0.065, 0, 0], { ...fine, taper: [0.94, 0.9] }), box('speaker_grille', [0.074, 0.13, 0.002], [s * 0.065, 0.048, 0.0482], { tile: 0.06, turn: [-1.6, 0, 0] }), s > 0 && [button('plastic_grey', 0.009, [0.05, 0.022, 0.049], 0.008, { turn: [90, 0, 0] }), button('plastic_grey', 0.009, [0.08, 0.022, 0.049], 0.008, { turn: [90, 0, 0] }), box('lamp_turn_on', [0.003, 0.003, 0.002], [0.065, 0.034, 0.0494], thin)]]), { kilos: 1.1, draws: 10, ports: [line('in', [0.05, 0.05, -0.05]), mains([0.08, 0.05, -0.05])] })
  make('speakers_black', [
    box('plastic_black', [0.17, 0.24, 0.22], [0, 0, -0.02], { tile: 0.4 }), put([tube('rubber', 0.066, 0.004, [0, 0, 0], { sides: 22, ...fine }), tube('case_steel', 0.05, 0.005, [0, 0, 0], { top: 0.02, sides: 20, ...fine }), ball('piano_black', 0.02, [0, 0, 0], { rings: 6, sides: 12, squash: 0.5 })], [0, 0.145, 0.09], [90, 0, 0]), put(tube('piano_black', 0.022, 0.002, [0, 0, 0], { sides: 14, ...thin }), [0, 0.04, 0.09], [90, 0, 0]),
    [-1, 1].map(s => [box('plastic_black', [0.07, 0.15, 0.075], [s * 0.15, 0.01, 0.04], { ...fine, taper: [0.8, 0.7] }), tube('plastic_black', 0.036, 0.01, [s * 0.15, 0, 0.04], { sides: 14, ...fine }), put([tube('case_silver', 0.024, 0.003, [0, 0, 0], { sides: 16, ...thin }), tube('rubber', 0.019, 0.004, [0, 0, 0], { top: 0.008, sides: 16, ...thin })], [s * 0.15, 0.07, 0.0725], [82, 0, 0]), put(tube('case_silver', 0.009, 0.003, [0, 0, 0], { sides: 10, ...thin }), [s * 0.15, 0.118, 0.0685], [82, 0, 0])]),
  ], { kilos: 4.2, draws: 40, ports: [line('in', [0.04, 0.16, -0.13]), mains([-0.04, 0.05, -0.13])] })
  make('microphone_desk', [
    tube('case_black', 0.058, 0.01, [0, 0, 0], { sides: 24, ...fine }), tube('case_black', 0.007, 0.07, [0, 0.01, 0], { sides: 10, ...thin }), [-1, 1].map(s => box('case_black', [0.005, 0.11, 0.014], [s * 0.034, 0.07, 0], thin)), box('case_black', [0.073, 0.006, 0.014], [0, 0.07, 0], thin), tube('aluminium_graphite', 0.027, 0.1, [0, 0.085, 0], { sides: 18, ...fine }),
    tube('speaker_grille', 0.0265, 0.05, [0, 0.185, 0], { sides: 18, tile: 0.04 }), ball('speaker_grille', 0.0265, [0, 0.2085, 0], { rings: 8, sides: 18, tile: 0.04 }), tube('metal_gold', 0.0275, 0.003, [0, 0.183, 0], { sides: 18, ...thin }), button('case_silver', 0.008, [0, 0.12, 0.026], 0.006, { turn: [90, 0, 0] }), tube('light_strip_lit', 0.0274, 0.002, [0, 0.09, 0], { sides: 18, shadow: false }),
  ], { kilos: 0.75, draws: 1.5, ports: [{ ...lead([0, 0.1, -0.027]), plug: 'usb_c' }] })
  // To look with. An eye on a foot from 2001, and a bar to hang over a screen
  make('webcam_ball', [tube('plastic_grey', 0.034, 0.012, [0, 0, 0], { top: 0.02, sides: 16, ...fine }), ball('pearl_white', 0.034, [0, 0.01, 0], { rings: 10, sides: 18, ...fine }), put([tube('plastic_grey', 0.018, 0.006, [0, 0, 0], { sides: 16, ...thin }), tube('piano_black', 0.011, 0.0075, [0, 0, 0], { sides: 14, ...thin }), ball('glass_blue', 0.007, [0, 0.002, 0], { rings: 5, sides: 10, ...thin })], [0, 0.046, 0.03], [86, 0, 0]), box('lamp_turn_on', [0.003, 0.003, 0.002], [0, 0.07, 0.0215], thin)], { kilos: 0.12, draws: 1, ports: [lead([0, 0.008, -0.031])] })
  make('webcam_bar', [
    slab('plastic_black', 0.094, 0.029, 0.024, 0.0135, [0, 0.03, 0], { s: 0.003 }), put([tube('case_black', 0.011, 0.003, [0, 0, 0], { sides: 16, ...thin }), tube('piano_black', 0.008, 0.0036, [0, 0, 0], { sides: 14, ...thin }), ball('glass_blue', 0.004, [0, 0.0005, 0], { rings: 4, sides: 8, ...thin })], [0, 0.0445, 0.0115], [90, 0, 0]), [-1, 1].map(s => box('speaker_grille', [0.016, 0.006, 0.001], [s * 0.03, 0.0415, 0.012], { tile: 0.02, shadow: false })), box('lamp_turn_on', [0.003, 0.0015, 0.001], [0.016, 0.0438, 0.012], thin),
    box('plastic_black', [0.036, 0.008, 0.044], [0, 0.0225, -0.006], fine), box('plastic_black', [0.034, 0.026, 0.005], [0, 0, -0.027], fine),
  ], { kilos: 0.16, draws: 1.5, ports: [{ ...lead([0, 0.044, -0.0125]), plug: 'usb_c' }] })

  // ---- For the desk
  make('keyboard_compact', [block('pearl_white', 0.296, 0.11, 0.018, 0.008, [0, 0, 0], { s: 0.002 }), flat('keys_note_lit', 0.284, 0.098, [0, 0.0185, 0])], { kilos: 0.78, draws: 2, ports: [{ ...lead([0, 0.01, -0.055]), plug: 'usb_c' }] })
  make('trackball', [hull('plastic_grey', [[-0.07, 0.05, 0.02, 0, 0.01], [-0.055, 0.08, 0.034, 0, 0.017], [0, 0.092, 0.044, 0, 0.022], [0.05, 0.08, 0.03, 0, 0.015], [0.068, 0.05, 0.014, 0, 0.007]], { outline: 'round', smooth: 2, ...fine }), ball('plastic_red', 0.0245, [-0.004, 0.011, -0.012], { rings: 10, sides: 18, ...fine }), [-1, 1].map(s => box('plastic_beige', [0.016, 0.004, 0.044], [s * 0.037 - 0.002, 0.032, -0.02], { ...fine, turn: [0, 0, -s * 24] }))], { kilos: 0.21, draws: 0.3, ports: [lead([0, 0.01, -0.069])] })
  make('mat_gaming', [box('rubber', [0.45, 0.003, 0.38], [0, 0, 0], { tile: 0.3 }), flat('mat_dragon', 0.444, 0.374, [0, 0.0034, 0])], { kilos: 0.36 })
  make('mat_plain', [box('rubber', [0.23, 0.005, 0.19], [0, 0, 0], { tile: 0.2 }), flat('cotton_blue', 0.228, 0.188, [0, 0.0054, 0])], { kilos: 0.06 })
  make('tablet_drawing', [
    block('case_black', 0.33, 0.21, 0.0085, 0.012, [0, 0, 0], { s: 0.0015 }), flat('touchpad_dark', 0.254, 0.16, [0.018, 0.0088, 0]), [-1, 1].flatMap(s => [-1, 1].map(k => box('lamp_turn_on', [0.005, 0.0004, 0.0012], [0.018 + s * 0.123, 0.0088, k * 0.079], thin))), range(0, 6).map(i => box('plastic_black', [0.016, 0.0015, 0.016], [-0.143, 0.0085, -0.06 + i * 0.024], thin)),
    put([tube('plastic_black', 0.0068, 0.11, [0, 0, 0], { top: 0.0055, sides: 12, ...fine }), tube('plastic_black', 0.0068, 0.03, [0, -0.03, 0], { sides: 12, ...fine }), tube('plastic_grey', 0.0012, 0.02, [0, -0.048, 0], { top: 0.0068, sides: 12, ...thin })], [0.05, 0.0158, 0.02], [90, -52, 0]),
  ], { kilos: 0.7, draws: 1, ports: [{ ...lead([-0.165, 0.0045, 0.02], 'left'), plug: 'usb_c' }] })
  make('hub_usb', [block('aluminium_silver', 0.108, 0.034, 0.014, 0.005, [0, 0, 0], { s: 0.0012 }), box('lamp_turn_on', [0.003, 0.0006, 0.003], [0.047, 0.0138, 0.008], thin)], { kilos: 0.06, draws: 0.5, inside: [['data_usb', 'data_usb']], ports: [{ ...lead([-0.054, 0.007, 0], 'left'), plug: 'usb_c' }, usb([-0.036, 0.0072, 0.017], { count: 4, step: [0.024, 0, 0], facing: 'front' })] })
  make('drive_external', [block('aluminium_graphite', 0.08, 0.115, 0.014, 0.009, [0, 0, 0], { s: 0.002 }), box('plastic_red', [0.0802, 0.0015, 0.004], [0, 0.0128, 0.03], thin), box('lamp_turn_on', [0.004, 0.0006, 0.0015], [0.028, 0.0138, -0.048], thin)], { kilos: 0.17, draws: 3, ports: [{ ...lead([0, 0.007, -0.0575]), plug: 'usb_c' }] })
  // ---- 1.44 MB each, and they were never enough
  const floppy = [box('plastic_black', [0.09, 0.0033, 0.094], [0, 0, 0], { ...thin, faces: { top: 'floppy_label' } }), box('case_silver', [0.034, 0.0037, 0.028], [0.006, -0.0002, -0.033], thin)]
  make('floppy_disk', floppy, { kilos: 0.02 })
  make('floppy_pack_10', [range(0, 10).map(i => put(floppy, [0, 0.047, -0.0165 + i * 0.0036], [90, 0, 0])), box('floppy_card', [0.096, 0.05, 0.042], [0, 0, 0.0005], { faces: { top: null } }), box('shrink_wrap', [0.097, 0.101, 0.043], [0, 0, 0.0005], thin)], { kilos: 0.22 })
  // ---- To print with, for as long as the ink lasts
  make('printer_inkjet', [
    hull('pearl_white', [[-0.15, 0.4, 0.13, 0, 0.07], [-0.14, 0.43, 0.145, 0, 0.075], [0.1, 0.43, 0.145, 0, 0.075], [0.14, 0.41, 0.11, 0, 0.058]], { cut: 0.2, tile: 0.4 }), box('piano_black', [0.36, 0.004, 0.18], [0, 0.146, -0.02], { tile: 0.3 }), box('plastic_grey', [0.27, 0.05, 0.04], [0, 0.025, 0.122], fine), box('piano_black', [0.25, 0.034, 0.004], [0, 0.034, 0.141], thin),
    put(box('plastic_grey', [0.25, 0.005, 0.14], [0, 0, 0.07], fine), [0, 0.028, 0.13], [6, 0, 0]), put([range(0, 3).map(i => box('paper', [0.21, 0.0006, 0.16], [i * 0.004 - 0.004, 0.006 + i * 0.001, 0.07], { shadow: false, turn: [0, i * 3 - 3, 0] })), flat('print_test', 0.2, 0.15, [0.004, 0.0094, 0.072], 3)], [0, 0.028, 0.12], [6, 0, 0]),
    put([box('plastic_grey', [0.25, 0.16, 0.006], [0, 0, 0], fine), box('paper', [0.21, 0.2, 0.004], [0, 0.005, 0.006], { shadow: false })], [0, 0.145, -0.115], [-20, 0, 0]), range(0, 4).map(i => button(i ? 'plastic_grey' : 'lamp_turn_on', 0.006, [0.14 + (i % 2) * 0.024, 0.15, 0.02 + Math.floor(i / 2) * 0.024], 0.002)), box('screen_no_signal', [0.04, 0.001, 0.028], [0.152, 0.1495, -0.03], { shadow: false }),
  ], { kilos: 4.8, draws: 14, ports: [lead([0.1, 0.05, -0.15]), mains([-0.1, 0.05, -0.15])] })
  for (const [name, tone] of [['black', 'plastic_black'], ['colour', 'plastic_blue']]) make(`ink_${name}`, [box('plastic_black', [0.03, 0.045, 0.05], [0, 0, 0], thin), box(tone, [0.0304, 0.018, 0.034], [0, 0.024, 0.0085], thin), name === 'colour' && ['plastic_red', 'plastic_yellow'].map((t, i) => box(t, [0.0308, 0.018, 0.0118], [0, 0.0242, 0.0085 + (i ? 0.0115 : -0.0115)], thin)), box('contacts_gold', [0.018, 0.012, 0.0006], [0, 0.006, -0.0253], thin), box('label_ink', [0.0306, 0.017, 0.034], [0, 0.005, 0.004], { faces: { front: null, back: null, top: null, bottom: null } })], { kilos: 0.045 })
  // ---- Wireless, with more aerials than a fishing boat
  make('router_gaming', [
    hull('case_black', [[-0.085, 0.12, 0.02, 0, 0.018], [-0.07, 0.2, 0.034, 0, 0.022], [0.04, 0.22, 0.036, 0, 0.022], [0.085, 0.13, 0.02, 0, 0.016]], { cut: 0.5, ...fine }), [-1, 1].map(s => box('light_strip_lit', [0.003, 0.001, 0.1], [s * 0.045, 0.0395, -0.01], { turn: [0, s * 24, 0], shadow: false })), box('steel_honeycomb', [0.06, 0.0008, 0.07], [0, 0.0395, -0.01], { tile: 0.05, shadow: false }), range(0, 5).map(i => box('lamp_turn_on', [0.006, 0.001, 0.002], [-0.024 + i * 0.012, 0.0365, 0.05], thin)),
    [-1, 1].flatMap(s => [[-0.06, 10], [0.03, 22]].map(([z, a]) => put([tube('plastic_black', 0.006, 0.018, [0, 0, 0], { sides: 8, ...thin }), box('plastic_black', [0.016, 0.14, 0.007], [0, 0.014, 0], { ...fine, taper: [0.7, 0.8] })], [s * 0.1, 0.026, z], [0, 0, -s * a]))),
  ], { kilos: 0.72, draws: 18, inside: [['data_network', 'data_network']], ports: [{ type: 'power_dc', role: 'in', plug: 'barrel', volts: [11, 13], at: [0.045, 0.018, -0.085], facing: 'back' }, { type: 'data_network', count: 4, at: [-0.044, 0.018, -0.085], step: [0.02, 0, 0], facing: 'back' }] })
  // Keyboards, mice and monitors that belong to a computer may be sold on their own as well
  for (const name of Object.keys(props)) if (/^(keyboard|mouse|monitor)_/.test(name)) props[name].sits ??= { type: 'goods', is: name }
}
