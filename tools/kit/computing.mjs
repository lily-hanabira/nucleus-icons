// What computers are made of: boards, chips, labels, fans and lights. See computers.mjs for the shapes and desktops.mjs for
// what is on their screens
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, n3, n4, n5, k1 } from '../lib.mjs'
import { range, mod, random } from '../pixels.mjs'
import { section, part } from '../texture-lib.mjs'
import { tone, box, center, fine } from './common.mjs'
import { sheet } from './print.mjs'

const [, t2, t3] = ramps.teal, TAU = Math.PI * 2
const face = (w = 64, h = 64) => ({ fit: 'face', size: [w, h], lift: 0 })
const RAINBOW = [r3, a2, a3, gr3, t3, b3, p2, k1], hue = t => RAINBOW[Math.floor(mod(t, 1) * 8)]

section('computing')

// Circuit boards. Tracks run straight and turn at 45 degrees, and end in pads
const board = (name, w, h, seed, [base, track, pad], count, extra) => {
  const s = sheet(w, h, base), rnd = random(seed)
  for (const i of range(0, count)) {
    const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h), lanes = 1 + Math.floor(rnd() * 4), across = rnd() > 0.5, long = 10 + rnd() * w * 0.25, bend = rnd() > 0.5 ? 1 : -1, turn = 4 + Math.floor(rnd() * 8)
    for (const l of range(0, lanes)) {
      let [u, v] = across ? [x, y + l * 2] : [x + l * 2, y]
      for (const k of range(0, Math.floor(long))) {
        s.set(u, v, track)
        const slant = k > long * 0.4 && k < long * 0.4 + turn
        u += across ? 1 : slant ? bend : 0
        v += across ? (slant ? bend : 0) : 1
      }
      s.set(u, v, pad)
    }
    if (i % 3 === 0) s.rect(x, y, 2, 1, i % 2 ? n3 : g3)
  }
  extra?.(s)
  s.paint(name, [0.42, 0.5, face(w, h)], (x, y) => (s.px[y * w + x] === base ? 0.3 : 0.6))
}
const holes = s => { for (const y of [10, 166, 310]) for (const x of [10, 128, 246]) s.ball(x, y, 4, 4, [g3, g4, g5]) }
board('motherboard_black', 256, 320, 7101, [ink, g1, g2], 260, s => {
  holes(s)
  // Pale lines at an angle, and the name of the board
  for (const i of range(0, 5)) for (const k of range(0, 90)) s.set(150 + k, 300 - k * 0.5 - i * 6, i % 2 ? g1 : g3)
  s.stroke('VOLTARI', 206, 246, { w: 9, h: 12, t: 1.1, fill: g5, slant: 0.25 })
  s.word('Z9 APEX', 206, 264, t3)
})
board('motherboard_white', 256, 320, 7104, [g6, g5, g3], 220, s => {
  holes(s)
  for (const i of range(0, 6)) for (const k of range(0, 90)) s.set(150 + k, 300 - k * 0.5 - i * 6, i % 2 ? g5 : b5)
  s.stroke('KESTREL', 206, 246, { w: 9, h: 12, t: 1.1, fill: g3, slant: 0.1 })
  s.word('SNOW B7', 206, 264, b4)
})
board('motherboard_green', 256, 320, 7102, [gr1, gr2, a3], 240, s => {
  holes(s)
  s.word('TERRAMAX', 205, 132, g6)
  s.word('MX440 REV 2', 205, 140, g6)
  for (const [x, y] of [[190, 190], [206, 190], [190, 206], [206, 206], [140, 170], [152, 170]]) {
    s.rect(x, y, 12, 8, ink)
    for (const k of range(0, 6)) for (const j of [-1, 8]) s.set(x + k * 2 + 1, y + j, g4)
  }
})
board('circuit_black', 128, 64, 7103, [ink, g1, g3], 46)
board('circuit_green', 128, 64, 7104, [gr1, gr2, a3], 46)
board('circuit_blue', 128, 64, 7105, [b1, b2, g4], 46)
board('circuit_red', 128, 64, 7106, [r1, r2, a3], 46)
// The edge that goes into a slot
part('contacts_gold', [0.3, 0.4, { ...face(64, 16), metal: 1 }], (x, y) => (mod(x, 3) < 2 && y > 2 ? [tone.gold, 0.7, 0.7, { rough: 0.2 }] : [[ink, gr1], 0.2, 0.2, { metal: 0, rough: 0.6 }]))
// Eight chips in a row
for (const [name, back] of [['memory_chips_green', gr1], ['memory_chips_black', ink]]) {
  const s = sheet(128, 32, back)
  for (const i of range(0, 8)) {
    const x = 4 + i * 15 + (i > 3 ? 2 : 0)
    s.rect(x, 6, 11, 17, back === ink ? g1 : ink)
    for (const j of range(0, 4)) for (const k of [-1, 11]) s.set(x + k, 8 + j * 4, g4)
    s.rect(x + 2, 9, 6, 1, g3)
    s.rect(x + 2, 12, 4, 1, g2)
  }
  s.rect(50, 1, 28, 4, g6)
  s.rect(52, 2, 18, 1, g3)
  for (const x of range(2, 126)) if (x % 3 && Math.abs(x - 58) > 2) s.rect(x, 28, 1, 4, a3)
  s.paint(name, [0.45, 0.8, face(128, 32)], (x, y) => (y > 5 && y < 23 ? 0.7 : 0.3))
}
// The lid of a processor
const lid = sheet(64, 64, gr1)
lid.rect(5, 5, 54, 54, g3)
lid.rect(7, 7, 50, 50, g4)
lid.word('CORVEX', 32, 18, g1)
lid.word('C9', 32, 27, g1, { tall: true })
lid.rect(18, 40, 28, 1, g2)
lid.rect(22, 44, 20, 1, g2)
for (const x of range(6, 58)) if (x % 3 === 0) for (const y of [1, 2, 61, 62]) lid.set(x, y, a3)
lid.paint('processor_lid', [0.3, 0.6, face()], (x, y) => (box(x, y, 5, 5, 58, 58) > 0 ? 0.8 : 0.2), (x, y) => ({ metal: box(x, y, 5, 5, 58, 58) > 0 ? 1 : 0 }))
// Those that came before it and beside it. The oldest is ceramic with a lid of gold, then the bare chip shows, and then it
// gets a lid of metal that says how fast it is
const marked = (name, back, draw, shiny) => {
  const s = sheet(64, 64, back)
  draw(s)
  s.paint(`processor_${name}`, [0.4, 0.4, face()], () => 0.5, (x, y) => ({ metal: shiny(x, y) ? 1 : 0 }))
}
const gold = (x, y) => box(x, y, 16, 16, 47, 47) > 0, square = (x, y) => box(x, y, 5, 5, 58, 58) > 0
marked('66', g2, s => {
  s.rect(0, 0, 64, 64, g1)
  s.rect(1, 1, 62, 62, g2)
  s.rect(16, 16, 32, 32, a2)
  s.rect(17, 17, 30, 30, a3)
  s.word('CORVEX', 32, 5, g5)
  s.word('C4', 32, 24, r1, { tall: true })
  s.word('66', 32, 35, r1)
  s.word('66MHZ', 32, 54, g5)
}, gold)
marked('500', gr1, s => {
  for (const i of range(0, 26)) s.rect(3 + ((i * 17) % 56), 3 + ((i * 29) % 57), 3, 1, gr2)
  s.rect(21, 20, 23, 23, ink)
  s.rect(22, 21, 21, 21, b5)
  s.rect(24, 23, 17, 17, b3)
  s.word('CORVEX C6', 32, 6, g6)
  s.word('500 MHZ', 32, 52, g6)
}, (x, y) => box(x, y, 22, 21, 42, 41) > 0)
marked('900', p1, s => {
  s.rect(1, 1, 62, 62, p2)
  for (const [x, y] of [[9, 12], [54, 12], [9, 51], [54, 51]]) s.ball(x, y, 5, 5, [ink, g1, g2])
  s.rect(22, 25, 21, 15, ink)
  s.rect(23, 26, 19, 13, b5)
  s.word('HELION', 32, 10, white)
  s.word('H7 900', 32, 49, a3)
}, (x, y) => box(x, y, 23, 26, 41, 38) > 0)
for (const [name, brand, model, speed, c] of [['2300', 'CORVEX', 'C7', '2.3GHZ', b2], ['dual', 'CORVEX', 'C8 DUO', '2.4GHZ', b2], ['six', 'HELION', 'H5', '6 CORES', r2]]) marked(name, gr1, s => {
  s.rect(5, 5, 54, 54, g3)
  s.rect(7, 7, 50, 50, g5)
  if (name === 'six') for (const [x, y] of [[5, 26], [53, 26], [26, 5], [26, 53]]) s.rect(x, y, x === 26 ? 12 : 6, x === 26 ? 6 : 12, gr1)
  s.word(brand, 32, 15, g1)
  s.word(model, 32, 25, c, { tall: true })
  s.word(speed, 32, 38, g1)
  s.rect(20, 47, 24, 1, g3)
}, square)
part('chip_plain', [0.5, 0.4, face()], (x, y) => [tone.black, box(x, y, 12, 18, 51, 21) > 0 || box(x, y, 12, 28, 40, 30) > 0 || box(x, y, 12, 36, 46, 38) > 0 ? 1 : center(x, y, 8, 8) < 3 ? 0 : 0.4, 0.6])
part('connector_pins', [0.5, 1, face()], (x, y) => (center(mod(x, 8), mod(y, 8), 3.5, 3.5) < 2 ? [tone.gold, 0.7, 1, { metal: 1 }] : [tone.black, 0.4, 0.3, { metal: 0 }]))

// Fans. The blades and the guard have holes, so what is behind shows
for (const [name, ramp] of [['fan_blades_black', [ink, g1, g2]], ['fan_blades_white', [g4, g5, g6, white]], ['fan_blades_clear', [b4, b5, b6]]]) part(name, [0.4, 2, { ...face(), alpha: 'cutout' }], (x, y) => {
  const d = center(x, y), a = mod((Math.atan2(y - 31.5, x - 31.5) / TAU) * 9 + d * 0.035, 1), hub = d < 10
  return [d < 7 ? [g4, g5] : ramp, hub ? 0.6 : 0.2 + a * 0.8, hub ? 1 : a, { alpha: d < 29.5 && (hub || a < 0.74) ? 1 : 0 }]
})
for (const [name, ramp] of [['fan_frame_black', [ink, g1, g2]], ['fan_frame_white', [g4, g5, g6]], ['fan_frame_grey', [g2, g3, g4]]]) part(name, [0.45, 1, { ...face(), alpha: 'cutout' }], (x, y) => {
  const screw = Math.min(center(x, y, 5, 5), center(x, y, 58, 5), center(x, y, 5, 58), center(x, y, 58, 58))
  return [screw < 3 ? tone.steel : ramp, screw < 1.5 ? 0 : 0.55, 0.6, { alpha: center(x, y) > 30 ? 1 : 0 }]
})
part('fan_guard', [0.3, 2, { ...face(), metal: 1, alpha: 'cutout' }], (x, y) => {
  const d = center(x, y)
  return [tone.chrome, 0.6, 1, { alpha: d < 31 && (mod(d, 6) < 1.6 || d < 5 || Math.abs(Math.abs(x - 31.5) - Math.abs(y - 31.5)) < 1.3) ? 1 : 0 }]
})
for (const [name, lit] of [['fan_ring_lit', true], ['fan_ring_dark', false]]) part(name, [0.3, 0.6, { ...face(), alpha: 'cutout', ...(lit && { glow: 1.6 }) }], (x, y) => {
  const d = center(x, y), c = hue(Math.atan2(y - 31.5, x - 31.5) / TAU)
  return [lit ? [c] : [g3, g4, g5], 0.5, 0.5, { alpha: d > 25 && d < 30.5 ? 1 : 0, ...(lit && { glow: c }) }]
})
for (const [name, lit] of [['light_strip_lit', true], ['light_strip_dark', false]]) part(name, [0.3, 0.2, { ...face(64, 16), ...(lit && { glow: 1.6 }) }], x => (lit ? [[hue(x / 64)], 0.5, 0.5, { glow: hue(x / 64) }] : [[g3, g4, g5], 0.5, 0.5]))
// Fins seen from the edge, and round holes in sheet steel
part('cooling_fins', [0.35, 4, { metal: 1 }], (x, y) => [tone.steel, mod(y, 4) < 2 ? 0.75 : 0.05, mod(y, 4) < 2 ? 1 : 0])
part('cooling_fins_black', [0.4, 4, { metal: 0.8 }], (x, y) => [tone.black, mod(y, 4) < 2 ? 0.95 : 0.1, mod(y, 4) < 2 ? 1 : 0])
part('steel_honeycomb', [0.45, 2, { metal: 0.7, alpha: 'cutout' }], (x, y) => [tone.black, 0.8, 1, { alpha: center(mod(x + (Math.floor(y / 8) % 2) * 4, 8), mod(y, 8), 3.5, 3.5) < 2.9 ? 0 : 1 }])
// Painted and bare sheet metal for cases, smooth as it comes out of a press
for (const [name, ramp, tone0, rough, metal] of [['case_black', [ink, g1], 0.1, 0.5, 0.3], ['case_steel', [g3, g4], 0.88, 0.45, 0.4], ['case_silver', [g4, g5], 0.12, 0.32, 0.6]]) part(name, [rough, 0.1, { metal, lift: 0 }], (x, y) => [ramp, tone0 + (fine(x, y) - 0.5) * 0.12, 0.5])
// Glass and blue acrylic for a side. Clear, with two streaks of light across them
for (const [name, ramp, thin] of [['case_glass', [b5, b6, white], 0.07], ['case_acrylic', [b2, b3, b5], 0.24]]) part(name, [0.06, 0, { ...face(128, 128), alpha: 'blend' }], (x, y) => {
  const d = x + y * 0.8, streak = (d > 74 && d < 92) || (d > 98 && d < 104)
  return [ramp, streak ? 1 : 0.4, 0.5, { alpha: streak ? thin + 0.14 : thin }]
})

// Labels on what goes inside
const plate = (name, w, h, back, draw, [rough, depth, more] = [0.5, 0.2]) => {
  const s = sheet(w, h, back)
  draw(s)
  s.paint(name, [rough, depth, { ...face(w, h), ...more }])
}
plate('psu_label_grey', 128, 64, g5, s => {
  s.rect(2, 2, 124, 60, white)
  s.word('POWERLINE', 32, 6, ink, { tall: true })
  s.word('PL300', 104, 6, r2, { tall: true })
  s.word('300W MAX', 100, 15, ink)
  for (const [i, [volts, amps]] of [['3V', '14A'], ['5V', '30A'], ['12V', '10A'], ['5V', '2A'], ['12V', '1A']].entries()) {
    s.rect(6 + i * 23, 25, 22, 8, b1)
    s.word(volts, 17 + i * 23, 27, white)
    s.rect(6 + i * 23, 34, 22, 8, g5)
    s.word(amps, 17 + i * 23, 36, ink)
  }
  s.rect(6, 46, 50, 1, g3)
  s.rect(6, 49, 62, 1, g3)
  s.word('AC 230V 4A', 32, 54, ink)
  s.rect(92, 46, 30, 14, a3)
  s.word('DANGER', 107, 50, ink)
})
for (const [name, size, tone, rated, amps] of [['black', '750W', t3, 'GOLD', 62], ['550', '550W', b4, 'BRONZE', 45], ['1000', '1000W', a3, 'PLATINUM', 83]]) plate(`psu_label_${name}`, 128, 64, ink, s => {
  s.rect(0, 0, 128, 4, tone)
  for (const i of range(0, 8)) for (const k of range(0, 22)) s.set(84 + i * 6 + k, 30 - k, g1)
  s.stroke('VOLTARI', 46, 11, { w: 8, h: 10, t: 1.2, fill: white, slant: 0.2 })
  s.large(size, 98, 33, tone)
  s.word(`${rated} RATED`, 33, 29, a3)
  s.word('MODULAR', 30, 37, g4)
  s.rect(8, 47, 112, 1, g2)
  s.word(`12V ${amps}A`, 30, 52, g5)
  s.word('AC 100 240V', 90, 52, g5)
})
plate('psu_label_server', 128, 64, g6, s => {
  s.rect(0, 0, 128, 14, g2)
  s.word('800W PLATINUM', 64, 4, white, { tall: true })
  s.word('HOT PLUG', 28, 19, b2)
  s.rect(6, 28, 70, 1, g3)
  s.rect(6, 31, 58, 1, g3)
  s.word('12V 66A', 26, 37, ink)
  s.word('AC 100 240V 9A', 40, 46, ink)
  s.bars(86, 20, 36, 16)
  s.oval(104, 50, 10, 9, g4)
  s.oval(104, 50, 8, 7, g6)
  s.word('80', 104, 48, ink)
})
for (const [name, size, tone, pale] of [['solid', '1TB', r2, r4], ['solid_4tb', '4TB', b2, b5]]) plate(`drive_label_${name}`, 96, 128, ink, s => {
  s.rect(0, 92, 96, 36, tone)
  s.stroke('KESTREL', 48, 22, { w: 8, h: 11, t: 1.2, fill: white })
  s.word('SOLID STATE', 48, 41, g4)
  s.large(size, 48, 98, white)
  s.word('2 5 SATA', 48, 115, pale)
})
// A cast lid with a round bulge over the discs and a label on it
for (const [name, size, tone] of [['disk', '500GB', gr2], ['disk_80gb', '80GB', b2], ['disk_4tb', '4TB', r2]]) plate(`drive_label_${name}`, 96, 128, g4, s => {
  s.oval(48, 58, 45, 45, (u, v) => (u * u + v * v > 0.94 ? g3 : g5))
  s.rect(14, 22, 68, 58, white)
  s.rect(14, 22, 68, 14, tone)
  s.word('IRONVAULT', 48, 26, white, { tall: true })
  s.word(size, 31, 41, ink, { tall: true })
  s.word('7200RPM', 63, 42, ink)
  s.table(17, 52, 38, 24)
  s.bars(58, 56, 21, 18)
  s.oval(48, 104, 7, 7, g3)
  s.oval(48, 104, 5, 5, g4)
  for (const x of [5, 90]) for (const y of [5, 64, 122]) s.ball(x, y, 3, 3, [g2, g3, g5])
}, [0.4, 0.6, { metal: 0.4 }])
for (const [name, size, tone] of [['stick', '2TB', p3], ['stick_1tb', '1TB', t3]]) plate(`drive_label_${name}`, 128, 32, ink, s => {
  s.rect(6, 4, 96, 24, g1)
  s.rect(6, 4, 4, 24, tone)
  s.word('KESTREL PRO', 40, 8, white)
  s.word(`${size} NVME`, 34, 18, tone)
  s.bars(72, 14, 26, 11)
  s.rect(106, 8, 12, 16, g1)
  for (const y of range(1, 31)) if (y % 2) s.rect(124, y, 4, 1, a3)
})
plate('drive_label_optical', 64, 64, g4, s => {
  s.rect(10, 10, 44, 34, white)
  s.word('DVD RW', 32, 14, ink)
  s.table(13, 22, 38, 12)
  s.bars(16, 36, 32, 7)
}, [0.4, 0.3, { metal: 0.4 }])
for (const [name, back, text, line, shine] of [['drive_front_beige', n5, g2, n3, g5], ['drive_front_black', g1, g4, ink, g2]]) plate(name, 128, 32, back, s => {
  s.rect(4, 3, 120, 15, line)
  s.rect(5, 4, 118, 13, back)
  s.word('DVD RW', 24, 21, text)
  s.word('16X', 50, 21, text)
  s.rect(84, 23, 4, 2, gr3)
  s.rect(104, 22, 14, 5, line)
  s.rect(105, 23, 12, 3, shine)
})
plate('floppy_front', 128, 32, n5, s => {
  s.rect(6, 9, 116, 5, ink)
  s.rect(44, 6, 40, 10, n4)
  s.rect(46, 10, 36, 3, ink)
  s.rect(12, 21, 5, 3, gr3)
  s.rect(98, 18, 18, 8, n3)
  s.rect(99, 19, 16, 6, g5)
})
plate('card_shroud', 128, 64, ink, s => {
  for (const i of range(0, 12)) for (const k of range(0, 64)) if (i % 3) s.set(20 + i * 5 + k * 0.5, k, g1)
  s.rect(0, 54, 128, 3, t2)
  s.stroke('CORVEX', 46, 14, { w: 8, h: 11, t: 1.2, fill: white })
  s.word('STUDIO P6000', 46, 32, g4)
})
plate('card_backplate', 128, 64, g1, s => {
  for (const i of range(0, 14)) for (const k of range(0, 64)) s.set(70 + i * 4 + k * 0.6, k, i % 2 ? g2 : ink)
  s.stroke('VOLTARI', 44, 24, { w: 9, h: 13, t: 1.4, fill: g5, slant: 0.2 })
}, [0.4, 0.2, { metal: 0.6 }])
plate('card_back_white', 128, 64, g6, s => {
  for (const i of range(0, 10)) for (const k of range(0, 64)) s.set(78 + i * 5 + k * 0.5, k, i % 2 ? g5 : white)
  s.stroke('KESTREL', 44, 24, { w: 8, h: 12, t: 1.2, fill: g3 })
}, [0.35, 0.2])
// 2005: someone at the factory was told to make the cooler look fast
plate('card_robot', 128, 96, b1, s => {
  s.fade(0, 0, 128, 96, [p2, b2, b1, ink])
  for (const i of range(0, 22)) for (const k of range(0, 96)) if (k % 3) s.set(i * 11 - 60 + k * 1.4, k, i % 2 ? b2 : p2)
  for (const [x, y, r] of [[12, 12, 2], [112, 20, 1.4], [100, 62, 2], [22, 64, 1.4], [120, 48, 1]]) s.oval(x, y, r, r, white)
  // Shoulders, neck, a head with horns, and eyes that mean it
  s.oval(86, 92, 36, 32, (u, v) => (u + v < -0.7 ? g5 : u < 0.2 ? g4 : g2))
  for (const x of [58, 114]) s.ball(x, 70, 11, 10, [r1, r2, r4])
  s.rect(79, 54, 14, 10, g2)
  s.oval(86, 38, 18, 20, (u, v) => (u + v < -0.6 ? white : u < 0.25 ? g5 : g3))
  for (const [x, w] of [[64, 1], [108, -1]]) for (const k of range(0, 18)) s.rect(x + w * k * 0.3 - 2, 34 - k, 5 - k * 0.2, 1, k % 5 ? g4 : g2)
  s.rect(70, 32, 33, 9, ink)
  for (const [x, w] of [[73, 1], [99, -1]]) for (const k of range(0, 10)) s.rect(x + w * k, 33 + k * 0.5, 1, 3, k < 7 ? r3 : a3)
  for (const i of range(0, 6)) s.rect(76 + i * 4, 47, 2, 6, ink)
  s.stroke('VOLTARI', 32, 10, { w: 4, h: 9, t: 0.9, fill: a4, edge: r1, o: 1.2, slant: 0.2 })
  s.stroke('X850', 30, 54, { w: 8, h: 16, t: 1.8, fill: white, edge: ink, o: 1.6, slant: 0.2 })
}, [0.25, 0.1])
plate('card_audio_cover', 128, 64, ink, s => {
  s.rect(3, 3, 122, 58, g1)
  s.rect(5, 5, 118, 54, ink)
  for (const x of range(12, 116)) {
    const loud = Math.abs(Math.sin(x * 0.27) * Math.sin(x * 0.06))
    s.rect(x, 44 - loud * 10, 1, loud * 20 + 1, a3)
  }
  s.stroke('SONORA', 64, 12, { w: 9, h: 13, t: 1.3, fill: a4 })
})
plate('card_flash_cover', 128, 64, g3, s => {
  for (const y of range(0, 64)) if (y % 6 < 2) s.rect(0, y, 128, 1, g2)
  s.rect(10, 16, 70, 32, ink)
  s.stroke('KESTREL', 45, 21, { w: 7, h: 9, t: 1, fill: white })
  s.word('FLASH 4TB', 45, 37, a3)
}, [0.35, 1, { metal: 0.8 }])
const keys = (name, lit) => {
  const s = sheet(192, 64, ink)
  const key = (x, y, w) => {
    const c = lit ? hue(x / 192 + y / 260) : null
    s.rect(x, y, w, 8, c ?? g3)
    s.rect(x + 1, y + 1, w - 2, 6, c ? g1 : g6)
    s.rect(x + 2, y + 2, 2, 2, c ?? g2)
  }
  for (const i of range(0, 13)) key(Math.floor(4 + i * 10.4), 2, 9)
  for (const [j, [left, n]] of [[4, 13], [4, 13], [7, 12], [10, 11]].entries()) for (const i of range(0, n)) key(Math.floor(left + i * 10.4), 14 + j * 10, 9)
  key(4, 54, 13)
  key(19, 54, 13)
  key(34, 54, 60)
  for (const i of range(0, 4)) key(Math.floor(96 + i * 10.4), 54, 9)
  for (const j of range(0, 5)) for (const i of range(0, 3)) key(147 + i * 14, 14 + j * 10, 12)
  const at = (x, y) => s.px[y * 192 + x]
  s.paint(name, [0.5, 1.6, { ...face(192, 64), ...(lit && { glow: 1 }) }], (x, y) => (at(x, y) === ink ? 0 : 0.8), (x, y) => (lit && ![ink, g1].includes(at(x, y)) ? { glow: at(x, y) } : {}))
}
keys('keys_beige')
keys('keys_lit', true)
