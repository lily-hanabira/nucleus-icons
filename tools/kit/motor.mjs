// What vehicles wear: paints to choose from, glass to look through, lamps that go on and off, liveries for the sides of trucks, and
// the fronts of shops they deliver to. A lamp has a second texture of the same name with _on. See vehicles.mjs for the shapes
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, n1, n2, n3, n4, n5, k1, k2, k3 } from '../lib.mjs'
import { range, mod, random } from '../pixels.mjs'
import { section, part } from '../texture-lib.mjs'
import { tone, box, dome, center, soft, rough, fine } from './common.mjs'
import { sheet } from './print.mjs'
import { melfood } from './brands.mjs'

const [t1, t2, t3, t4] = ramps.teal, TAU = Math.PI * 2, face = { fit: 'face' }

section('vehicle')
{
  const gleam = y => Math.max(0, 1 - Math.abs(y - 14) / 9)
  const body = (name, ramp, metal = 0.4) => part(`car_paint_${name}`, [0.08, 0.1, { lift: 0, metal }], (x, y) => [ramp, 0.35 + gleam(y) * 0.45 + (fine(x, y) > 0.8 ? 0.08 : 0) + (soft(x, y) - 0.5) * 0.1, 0.5])
  body('white', [g5, g6, white, white], 0.1)
  body('orange', [r2, a1, a2, a4])
  body('purple', [p1, p1, p2, p3])
  body('teal', [t1, t2, t3, t4])
  body('pink', [k1, k1, k2, white])
  body('navy', [ink, b1, b1, b3])
  body('racing', [ink, ink, gr1, gr3])
  body('bronze', [ink, n1, n2, n4], 0.8)
  body('gunmetal', [ink, g1, g2, g4], 0.8)
  body('cream', [n4, n5, white, white], 0.1)
  body('sky', [b3, b4, b5, white])
  body('plum', [ink, r1, r1, k1])

  part('car_glass', [0.04, 0, { alpha: 'blend', lift: 0, vary: 0 }], (x, y) => {
    const streak = mod(x + y, 64) < 5
    return [streak ? [b6] : [b4], 0.5, 0.5, { alpha: streak ? 0.3 : 0.16 }]
  })
  // Seats: ribs down the middle and a seam on each side
  const seat = (name, middle, side, seam) => part(name, [0.8, 2.5, face], (x, y) => {
    const e = Math.min(x, 63 - x), m = mod(x - 14, 9)
    if (e === 12 || (e > 12 && y % 22 === 2)) return [seam, 0.5, 0]
    return e < 12 ? [side, 0.5 + (fine(x, y) - 0.5) * 0.4, 0.6 + dome(e - 6, 7) * 0.4] : [middle, 0.5 + dome(m - 4, 5) * 0.2 + (fine(x, y) - 0.5) * 0.3, 0.3 + dome(m - 4, 5) * 0.4]
  })
  seat('car_seat', [g1, g2, g3], [ink, g1, g2], [ink])
  seat('car_seat_sport', [r1, r2, r3], [ink, ink, g1], [g4])
  seat('car_seat_tan', [n2, n3, n4], [n1, n2, n3], [n5])
  part('car_carpet', [0.98, 0.8], (x, y) => [[ink, g1, g2], 0.42 + (fine(x, y) - 0.5) * 0.7 + (rough(x, y) - 0.5) * 0.2, fine(y, x)])
  part('car_lining', [0.8, 1.2, face], (x, y) => {
    const pocket = box(x, y, 6, 44, 50, 58), rest = box(x, y, 14, 26, 56, 33), pull = box(x, y, 8, 12, 18, 17)
    return pull > 0 ? [tone.chrome, 0.7, 1, { metal: 1, rough: 0.2 }] : rest > 0 ? [[g1, g2, g3], 0.8, 1] : pocket > 0 ? [[ink, g1], 0.2, 0.1] : [[ink, g1, g2], 0.6 + (fine(x, y) - 0.5) * 0.3, 0.6]
  })
  part('car_dash', [0.5, 1.5, { ...face, glow: 0.8 }], (x, y) => {
    for (const [cx, hand] of [[20, 2.4], [43, 3.9]]) {
      const d = center(x, y, cx, 32), a = Math.atan2(y - 32, x - cx)
      if (d < 18) return d > 16 ? [tone.chrome, 0.6, 1, { metal: 1 }] : d < 13 && Math.abs(Math.sin(a - hand)) * d < 1.1 && Math.cos(a - hand) > 0 ? [[r3], 0, 0.3, { glow: r3 }] : d > 11 && y < 42 && mod(a * 5, 1) < 0.35 ? [[b6], 0, 0.2, { glow: b5 }] : [tone.black, 0.05, 0]
    }
    return [tone.black, 0.4 + (fine(x, y) - 0.5) * 0.5, 0.8]
  })
  part('car_console', [0.4, 1.5, { ...face, glow: 0.9 }], (x, y) => {
    if (box(x, y, 8, 6, 56, 36) > 0) {
      const road = Math.abs(x - 32 - Math.sin(y / 6) * 5) < 3, side = Math.abs(y - 20 - (x - 32) * 0.3) < 1.5
      return [road || side ? [b5] : [x < 24 ? gr1 : b1], 0, 0.2, { glow: road || side ? b4 : b1 }]
    }
    const knob = [16, 32, 48].find(cx => center(x, y, cx, 50) < 6)
    return knob ? [[g3, g4, g5], 1 - center(x, y, knob, 50) / 8, 1] : [tone.black, 0.4, 0.6]
  })

  // Lamps. Off they are lenses, on they shine
  const lens = (name, dark, light, glow) => {
    for (const on of [false, true]) part(`lamp_${name}${on ? '_on' : ''}`, [0.08, 1.5, { ...face, size: [32, 32], ...(on && { glow: 1.6 }) }], (x, y) => {
      const e = Math.min(x, y, 31 - x, 31 - y), d = Math.hypot(x - 15.5, y - 15.5), v = (x % 4 === 0 ? 0 : 0.35) + (y < 10 ? 0.3 : 0.1)
      if (e < 1) return [tone.chrome, 0.4, 1, { metal: 1 }]
      return on ? [light, 1 - d / 26, 0.6, { glow: d < 9 ? glow[0] : glow[1] }] : [dark, d < 7 ? 0.95 : v, 0.6]
    })
  }
  lens('head', [g3, g4, g6, white], [b5, g6, white], [white, b6])
  lens('tail', [r1, r1, r2, r3], [r2, r3, r4], [r4, r3])
  lens('turn', [n1, a1, a1, a2], [a2, a3, a4], [a4, a3])
  lens('reverse', [g3, g4, g5, white], [g5, white], [white, g6])
  // Light on its way out, from the lamp at the top of the tile to nothing. The noise of a horn is drawn the same way
  part('beam_head', [1, 0, { ...face, alpha: 'blend', glow: 1.2, vary: 0, unlit: true }], (x, y) => [[a4, white], 1 - y / 80, 0, { alpha: Math.max(0, 1 - y / 62) ** 2 * 0.28, glow: a4 }])
  part('beam_horn', [1, 0, { ...face, alpha: 'blend', glow: 1, vary: 0, unlit: true }], (x, y) => {
    const d = Math.hypot(x - 31.5, y - 64), a = Math.abs(Math.atan2(x - 31.5, 64 - y)), on = [18, 34, 50].some(r => Math.abs(d - r) < 2.4) && a < 0.75
    return [[a3, white], 0.8, 0, { alpha: on ? 0.95 : 0, glow: a4 }]
  })
  part('plume_exhaust', [1, 0, { ...face, alpha: 'blend', vary: 0, unlit: true }], (x, y) => [[g4, g5, g6], 0.5 + (soft(x, y) - 0.5) * 0.9, 0, { alpha: 0.04 + Math.max(0, soft(y, x) * 0.6 + rough(x, y) * 0.4 - 0.36) * 0.7 }])

  // Wheels, with the tyre round them
  const rim = (name, at) => part(`wheel_${name}`, [0.25, 4, { ...face, metal: 1 }], (x, y) => {
    const d = center(x, y), a = Math.atan2(y - 31.5, x - 31.5)
    return d > 24 ? [tone.black, 0.4 + (d > 30 ? -0.2 : d > 25 && d < 26 ? 0.3 : 0), 0.7, { metal: 0, rough: 0.95 }] : at(d, a, x, y) ?? [tone.black, 0.12, 0, { rough: 0.7 }]
  })
  const spokes = (a, n, d) => Math.abs(mod(a / (TAU / n) + 0.5, 1) - 0.5) * (TAU / n) * d
  rim('steel', (d, a) => (d < 7 ? [[g3, g4, g5], 1 - d / 10, 1] : d > 13 && d < 18 && spokes(a, 8, d) > 4 ? null : [[g2, g3, g4], 0.5 + (d > 21 ? 0.3 : 0), 0.6]))
  rim('sport', (d, a) => (d < 4 ? [[r2, r3], 0.7, 1] : d > 21.5 ? [[g4, white], 0.6, 0.9] : spokes(a, 10, d) < 1.4 ? [[g4, g5, white], 0.6, 0.8] : d < 17 && a > 0.2 && a < 1.2 ? [[r2], 0.5, 0.2, { metal: 0 }] : null))
  rim('truck', (d, a) => (d < 8 ? [[g3, g4, g5], 1 - d / 12, 1] : Math.abs(d - 12) < 2 && spokes(a, 10, d) < 1.5 ? [tone.chrome, 0.9, 1.2] : d > 15 && d < 20 && spokes(a, 10, d) > 3.5 ? null : [[g4, g5, g6, white], 0.4 + (d > 21 ? 0.3 : 0), 0.6, { metal: 0.3 }]))
  part('truck_grille', [0.4, 3, { ...face }], (x, y) => (Math.min(x, 63 - x, y, 63 - y) < 3 ? [tone.chrome, 0.5, 1, { metal: 1 }] : mod(y, 10) < 5 ? [[ink, g1, g2], 0.8, 0.8] : [tone.black, 0, 0]))
  part('truck_doors', [0.4, 1.8, face], (x, y) => {
    const e = Math.min(x, y, 63 - x, 63 - y), bar = Math.abs(x - 44) < 1.5, lug = bar && [4, 22, 42, 59].some(k => Math.abs(y - k) < 2.5), hinge = x < 6 && [8, 32, 55].some(k => Math.abs(y - k) < 3), grip = Math.abs(y - 38) < 1.5 && x > 30 && x < 46
    return lug || grip || bar ? [tone.chrome, lug ? 0.4 : 0.7, 1.4, { metal: 1, rough: 0.3 }] : hinge ? [tone.iron, 0.6, 1, { metal: 1 }] : e < 2 ? [tone.black, 0.4, 0.6] : [[g4, g5, g6, white], 0.75 + (rough(x, y) - 0.5) * 0.3, 0.5]
  })
  part('truck_wall', [0.4, 1.4, { fit: 'strip' }], (x, y) => [[g4, g5, g6, white], (mod(x, 16) < 1 ? 0.1 : 0.7) + (y > 50 ? -0.25 : 0) + (rough(x, y) - 0.5) * 0.15, mod(x, 16) < 1 ? 0 : 0.6])
  part('reflective_tape', [0.3, 0.2, { fit: 'strip', glow: 0.5 }], (x, y) => [mod(x + y, 32) < 16 ? [r2, r3] : [a3, a4], 0.6 + (mod(x, 4) === mod(y, 4) ? 0.3 : 0), 0.5, { glow: mod(x + y, 32) < 16 ? r2 : a2 }])
  for (const [name, back, text, words] of [['front', g6, ink, 'NU26 CLS'], ['rear', a3, ink, 'NU26 CLS']]) {
    const s = sheet(64, 16, back)
    s.rect(0, 0, 8, 16, b1)
    s.oval(3.5, 6, 2, 2, a4)
    s.word('N', 4, 10, white)
    s.word(words, 36, 4, text, { tall: true })
    s.paint(`number_plate_${name}`, [0.4, 0.3, { ...face, size: [64, 16], lift: 0 }])
  }
  const taxi = sheet(64, 16, a3)
  for (const x of range(0, 64)) for (const y of [0, 1, 14, 15]) taxi.set(x, y, (x >> 1) + y & 1 ? ink : a4)
  taxi.word('TAXI', 32, 5, ink, { tall: true })
  taxi.paint('sign_taxi', [0.3, 0.3, { ...face, size: [64, 16], lift: 0, glow: 0.7 }], null, (x, y) => ({ glow: taxi.px[y * 64 + x] === a3 ? a3 : null }))
}

section('livery')
{
  const W = 256, H = 128, art = (name, back, draw) => {
    const s = sheet(W, H, back)
    draw(s, random(name.length * 7129))
    // Panels of the side, and the lights along its foot
    for (const x of [0, 85, 170, 255]) for (const y of range(0, H)) if (y % 3) s.set(x, y, g3)
    s.paint(`livery_${name}`, [0.35, 0.5, { ...face, size: [W, H], lift: 0.2 }], (x, y) => (x % 85 === 0 ? 0.2 : y < 2 || y > 125 ? 0.9 : 0.6))
  }
  const big = (s, text, cx, y, w, h, t, opts) => s.stroke(text, cx, y, { w: (w - (t * 2 + 1) * (text.length - 1)) / text.length, h, t, ...opts })
  art('plain', white, s => { s.rect(0, 112, W, 3, g5) })
  art('melfood', gr2, (s, rnd) => {
    s.fade(0, 0, W, H, [gr3, gr2, gr2, gr1])
    s.oval(206, 146, 96, 76, gr1)
    // A hill of what is inside
    for (const [x, y, r, c] of [[150, 112, 17, [r1, r3, r4]], [182, 108, 21, [a1, a2, a4]], [216, 110, 18, [r2, r3, white]], [242, 106, 17, [gr1, gr3, gr4]], [166, 92, 13, [gr1, gr3, gr4]], [199, 86, 15, [r2, r3, r4]], [229, 88, 13, [a2, a3, a4]]]) {
      s.ball(x, y, r, r, c)
      s.rect(x, y - r - 3, 2, 5, n1)
      s.oval(x + 5, y - r - 1, 4, 2, gr4)
    }
    big(s, 'MELFOOD', 90, 22, 150, 30, 4, { fill: white, edge: gr1, o: 2, drop: 2 })
    s.large('KEPT COLD', 62, 76, a4, gr1)
    for (const i of range(0, 16)) {
      const x = 14 + rnd() * 120, y = 94 + rnd() * 26
      s.rect(x - 2, y, 5, 1, gr4)
      s.rect(x, y - 2, 1, 5, gr4)
      if (i % 3 === 0) s.set(x, y, white)
    }
  })
  art('vorp', p1, (s, rnd) => {
    s.fade(0, 0, W, H, [p2, p1, p1, p1])
    const beans = [[r3, r1, white], [a3, a1, a4], [gr3, gr1, gr4], [b4, b2, white], [k2, k1, white], [a2, r2, a4]]
    for (const i of range(0, 46)) {
      const [c, dark, shine] = beans[i % 6], x = rnd() * W, y = 84 + Math.abs(x - 128) * -0.12 + rnd() * 46
      s.oval(x, y, 11, 7.5, (u, v) => (u + v > 0.7 ? dark : v < -0.3 && u < 0 && u > -0.6 ? shine : c))
    }
    big(s, 'VORP', 128, 14, 190, 42, 8, { fill: v => (v < 0.4 ? a4 : v < 0.75 ? a3 : a2), edge: ink, o: 3, drop: 3, slant: 0.12 })
  })
  art('overmoor', b1, s => {
    s.fade(0, 0, W, 70, [b2, b2, b1])
    // Moors under a low sun
    s.oval(206, 62, 20, 20, a3)
    s.oval(206, 62, 15, 15, a4)
    for (const [k, c] of [[0, b3], [1, b2], [2, ink]]) for (const x of range(0, W)) s.rect(x, Math.round(70 + k * 13 + Math.sin(x / (31 - k * 5) + k * 2) * 7 + Math.sin(x / 11 + k) * 2), 1, 60, c)
    big(s, 'OVERMOOR', 94, 20, 164, 26, 4, { fill: white, edge: ink, o: 2 })
    s.large('HAULAGE', 46, 104, a4)
    s.word('ANY LOAD, ANY WEATHER'.replace(',', ''), 190, 110, b5)
  })
  art('hoppit', a2, s => {
    s.fade(0, 0, W, H, [a3, a2, a2, a1])
    for (const i of range(0, 5)) s.rect(8, 46 + i * 13, 50 - i * 7, 4, a4)
    // A rabbit in a hurry, with a parcel
    for (const [x, y, rx, ry] of [[96, 78, 30, 18], [128, 58, 14, 12], [70, 70, 8, 8]]) s.oval(x, y, rx, ry, white)
    for (const [x0, y0, dx] of [[122, 46, -20], [128, 44, -16]]) for (const i of range(0, 18)) s.oval(x0 + (dx * i) / 18, y0 - i * 0.8, 3.4, 4, i > 4 && i < 14 ? (dx < -18 ? white : k3) : white)
    for (const [x, y, dx] of [[78, 92, -16], [84, 94, -14], [116, 90, 18], [112, 92, 14]]) for (const i of range(0, 14)) s.oval(x + (dx * i) / 14, y + i * 0.7, 4, 3.5, white)
    s.oval(133, 56, 2, 2.5, ink)
    s.oval(141, 60, 2, 1.5, k1)
    s.rect(82, 46, 28, 20, n3)
    s.rect(82, 46, 28, 3, n4)
    s.rect(94, 46, 4, 20, r3)
    big(s, 'HOPPIT', 198, 34, 100, 24, 4, { fill: ink, slant: 0.2 })
    s.large('PARCELS', 198, 72, white, a1)
  })
  art('nucleus', white, s => {
    s.rect(0, 88, W, 40, b1)
    s.rect(0, 84, W, 4, b3)
    for (const turn of [0, TAU / 6, TAU / 3]) for (const i of range(0, 200)) {
      const a = (i / 200) * TAU, u = Math.cos(a) * 32, v = Math.sin(a) * 11
      s.oval(46 + u * Math.cos(turn) - v * Math.sin(turn), 46 + u * Math.sin(turn) + v * Math.cos(turn), 1.4, 1.4, b3)
    }
    s.ball(46, 46, 7, 7, [r2, r3, r4])
    big(s, 'NUCLEUS', 166, 32, 150, 28, 4, { fill: b1 })
    s.large('WORLD SUPPLY', 128, 102, white)
  })
}

// What stands over the door of a shop, and in its window
section('shopfront')
{
  const board = (name, back, draw, glow) => {
    const s = sheet(256, 32, back)
    draw(s)
    for (const y of [0, 31]) s.rect(0, y, 256, 1, ink)
    s.paint(`fascia_${name}`, [0.4, 0.6, { ...face, size: [256, 32], lift: 0.2, ...(glow.length && { glow: 0.7 }) }], null, (x, y) => ({ glow: glow.includes(s.px[y * 256 + x]) ? s.px[y * 256 + x] : null }))
  }
  const name = sheet(64, 16, white)
  name.rect(0, 0, 64, 16, ink)
  name.rect(1, 1, 62, 14, white)
  name.word('ORBIT LANE', 32, 4, ink, { tall: true })
  name.paint('street_name', [0.4, 0.3, { ...face, size: [64, 16], lift: 0 }])
  const say = (s, text, cx, w, fill, edge, t = 2) => s.stroke(text, cx, 9, { w: (w - (t * 2 + 1) * (text.length - 1)) / text.length, h: 14, t, fill, edge, o: edge ? 1.5 : 0 })
  board('melfood', gr2, s => {
    s.rect(0, 26, 256, 3, gr4)
    say(s, 'MELFOOD MARKET', 128, 200, white, gr1)
    for (const x of [14, 241]) s.ball(x, 14, 8, 8, [r1, r3, r4])
  }, [white, gr4])
  board('bakery', k2, s => {
    for (const x of range(0, 256, 1)) s.rect(x, 0, 1, 4 + (x % 16 < 8 ? 2 : 0), white)
    say(s, 'CRUMB AND CO', 128, 150, r1)
    for (const x of [30, 226]) s.oval(x, 17, 14, 7, (u, v) => (u + v > 0.6 ? n2 : Math.abs(u * 3 % 1) < 0.25 ? n4 : n3))
  }, [])
  board('books', ink, s => {
    s.rect(4, 3, 248, 1, a3)
    s.rect(4, 28, 248, 1, a3)
    say(s, 'THE QUIET PAGE', 128, 178, a4, null, 1.4)
  }, [a4])
  board('arcade', p1, s => {
    for (const i of range(0, 60)) s.rect((i * 53) % 256, (i * 17) % 32, 2, 2, [b4, k2, a3][i % 3])
    say(s, 'HIGH SCORE', 128, 130, a4, k1)
  }, [a4, k2, b4, a3])
  board('cafe', n1, s => {
    say(s, 'SECOND CUP', 120, 120, n5, null, 1.6)
    s.rect(206, 12, 16, 11, n5)
    s.oval(223, 17, 4, 4, (u, v) => (u * u + v * v > 0.35 ? n5 : null))
    for (const x of [210, 216]) for (const y of range(0, 6)) s.set(x + Math.round(Math.sin(y)), 4 + y, white)
  }, [n5])
  board('flowers', t2, s => {
    say(s, 'PETAL ROW', 128, 110, white, t1)
    for (const i of range(0, 9)) for (const x of [12 + i * 7, 244 - i * 7]) s.ball(x, 10 + ((i * 7) % 14), 3.4, 3.4, [[r1, r3, r4], [k1, k2, k3], [a2, a3, a4]][i % 3])
  }, [])
}
