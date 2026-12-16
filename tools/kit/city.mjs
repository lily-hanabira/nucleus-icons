// Streets, vehicles, frames of steel and timber, and everything electrical
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, n1, n2, n3, n4, n5, k2, k3 } from '../lib.mjs'
import { range, mod, clamp, random } from '../pixels.mjs'
import { section, part, cells, cracks, tau } from '../texture-lib.mjs'
import { tone, fold, box, up, dome, lattice, center, soft, rough, fine, hair, stamp } from './common.mjs'

const TAU = Math.PI * 2, crease = cells(2501, 7, 7, { jitter: 1 })
const face = { fit: 'face' }, strip = { fit: 'strip' }
const tar = (x, y, h = 0.4) => [[ink, g1, g2, g3], 0.2 + fine(x, y) * 0.5 + (rough(y, x) - 0.5) * 0.3, h + fine(x, y) * 0.2, { rough: 0.92 }]
const paint = (ramp, x, y, h = 0.6) => (fine(x, y) < 0.34 ? tar(x, y) : [ramp, 0.6 + (fine(x, y) - 0.5) * 0.4, h, { rough: 0.6 }])

section('street')
{
  // Roads run up the tile
  part('road_line', [0.92, 0.8], (x, y) => (Math.abs(x - 31.5) < 3 && y < 36 ? paint([g5, g6, white], x, y) : tar(x, y)))
  part('road_line_double', [0.92, 0.8], (x, y) => (Math.abs(Math.abs(x - 31.5) - 5) < 2 ? paint([a2, a3, a4], x, y) : tar(x, y)))
  part('road_edge', [0.92, 0.8], (x, y) => (x > 6 && x < 11 ? paint([g5, g6, white], x, y) : tar(x, y)))
  part('road_crossing', [0.92, 0.8], (x, y) => (mod(x, 32) < 17 ? paint([g5, g6, white], x, y) : tar(x, y)))
  part('road_arrow', [0.92, 0.8, face], (x, y) => (box(x, y, 28, 26, 35, 60) > 0 || (y > 3 && y <= 26 && Math.abs(x - 31.5) < (y - 3) * 0.6) ? paint([g5, g6, white], x, y) : tar(x, y)))
  const patch = (x, y) => soft(x, y) + (rough(x, y) - 0.5) * 0.2
  part('road_patched', [0.92, 1], (x, y) => (Math.abs(patch(x, y) - 0.55) < 0.014 ? [tone.black, 0.1, 0.8, { rough: 0.3 }] : patch(x, y) > 0.55 ? [tone.black, 0.45 + fine(x, y) * 0.3, 0.7] : tar(x, y)))
  part('kerb', [0.85, 5, strip], (x, y) => (y < 22 ? [tone.stone, mod(x, 32) === 0 ? 0.05 : 0.6 + (rough(x, y) - 0.5) * 0.4, mod(x, 32) === 0 ? 0.7 : 1] : y < 40 ? [tone.stone, 0.3 + (rough(x, y) - 0.5) * 0.4, 1 - (y - 22) / 22] : tar(x, y, 0)))
  part('hazard_stripes', [0.45, 0.2, strip], (x, y) => [mod(x + y, 32) < 16 ? [a2, a3] : [ink, g1], 0.5 + (fine(x, y) - 0.5) * 0.5, fine(x, y)])
  part('manhole', [0.5, 1.4, { ...face, metal: 1 }], (x, y) => {
    const d = center(x, y)
    if (d > 30) return [...tar(x, y).slice(0, 3), { rough: 0.92, metal: 0 }]
    return [tone.iron, 0.5, d > 26 ? 0.9 : mod(x + y, 8) < 3 || mod(x - y, 8) < 3 ? 1 : 0.4]
  })
  part('gutter_grate', [0.5, 4, { ...face, metal: 1 }], (x, y) => (Math.min(x, y, 63 - x, 63 - y) < 5 || mod(x, 8) < 4 || Math.abs(y - 31.5) < 2 ? [tone.iron, 0.5, 1] : [tone.black, 0, 0]))
  part('graffiti', [0.8, 1.2], (x, y) => {
    const row = Math.floor(y / 8), gap = mod(y, 8) === 7 || mod(x + (row % 2) * 8, 16) === 15, s = y - 32 - Math.sin(x * 0.2) * 11, t = y - 30 - Math.cos(x * 0.31) * 13, h = gap ? 0 : 0.8
    if (Math.abs(s) < 5) return [Math.abs(s) > 3.2 ? [ink] : [k2, k3], 0.5, h]
    if (Math.abs(t) < 3.6) return [[ramps.teal[1], ramps.teal[2], a4], (y - 10) / 44, h]
    return [[g2, r1, r2, n2], gap ? 0 : 0.5 + (rough(x, y) - 0.5) * 0.6, h]
  })
  part('awning', [0.85, 1.4, strip], (x, y) => [mod(x, 16) < 8 ? [r1, r2, r3] : [g5, g6, white], 0.65 - y / 220, y > 54 ? dome(mod(x, 8) - 3.5, 5) : 0.5 + dome(mod(x, 8) - 3.5, 5) * 0.3])
  part('sign_shop', [0.5, 1, { ...face, glow: 0.8 }], (x, y) => {
    const e = Math.min(x, y, 63 - x, 63 - y), glyph = y > 18 && y < 45 && x > 8 && x < 55 && mod(x - 8, 12) < 8 && (mod(y - 18, 13) < 3 || mod(x - 8, 12) < 3 || (Math.floor((x - 8) / 12) % 2 && mod(x - 8, 12) > 5))
    return e < 3 ? [tone.gold, 0.5, 1, { metal: 1, rough: 0.3 }] : glyph ? [[a4, n5, white], 0.7, 0.7, { glow: a4 }] : [[p1, r1], 0.3, 0.3]
  })
}

section('vehicle')
{
  const gleam = y => Math.max(0, 1 - Math.abs(y - 14) / 9)
  const body = (name, ramp, metalness = 0.4) => part(name, [0.08, 0.1, { lift: 0, metal: metalness }], (x, y) => [ramp, 0.35 + gleam(y) * 0.45 + (fine(x, y) > 0.8 ? 0.08 : 0) + (soft(x, y) - 0.5) * 0.1, 0.5])
  body('car_paint_red', [r1, r2, r3, white])
  body('car_paint_blue', [b1, b2, b3, b6])
  body('car_paint_green', [ink, gr1, gr2, gr4])
  body('car_paint_black', [ink, ink, g1, g4])
  body('car_paint_silver', [g3, g4, g5, white], 0.8)
  body('car_paint_yellow', [a2, a3, a4, white])
  part('chrome', [0.03, 0, { metal: 1, lift: 0 }], (x, y) => [[b5, white, g5, g2, g1, g3, g5, white], clamp(y / 63 + (soft(x, y) - 0.5) * 0.12, 0, 1), 0.5])
  part('car_door', [0.1, 1.6, { ...face, metal: 0.4 }], (x, y) => {
    const win = y < 25 && y > 2 && x > 8 + (24 - y) * 0.45 && x < 57, seam = Math.abs(x - 3) < 1 || Math.abs(x - 60) < 1 || Math.abs(y - 61) < 1, handle = box(x, y, 46, 30, 56, 33)
    if (win) return [[ink, b1, b2, b4], 0.3 + (mod(x + y, 40) < 9 ? 0.5 : 0), 0, { rough: 0.04, metal: 0 }]
    if (handle > 0) return [tone.chrome, 0.8, 1.2, { metal: 1 }]
    return [[r1, r2, r3, white], seam ? 0 : 0.4 + gleam(y - 22) * 0.3, seam ? 0 : y > 44 && y < 48 ? 0.8 : 0.6]
  })
  const lamp = (name, ramp, glow) => part(name, [0.08, 2.5, { ...face, glow: 0.9 }], (x, y) => {
    const d = center(x, y)
    return d > 29 ? [tone.chrome, 0.6, 1, { metal: 1 }] : [ramp, 1 - d / 34 - (mod(x, 6) === 0 ? 0.2 : 0), dome(d, 33) * 0.8, { glow: d < 12 ? glow[0] : d < 22 ? glow[1] : null }]
  })
  lamp('headlight', [g3, b5, g6, white], [white, b6])
  lamp('taillight', [r1, r2, r3, r4], [r3, r2])
  lamp('indicator', [a1, a2, a3, a4], [a3, a2])
  part('grille_chrome', [0.15, 3, { metal: 1 }], (x, y) => (mod(y, 8) < 4 ? [tone.chrome, 0.5 + dome(mod(y, 8) - 1.5, 2.5) * 0.3, dome(mod(y, 8) - 1.5, 2.5)] : [tone.black, 0.1, 0, { metal: 0, rough: 0.8 }]))
  part('tyre_tread', [0.95, 2.5, strip], (x, y) => {
    const v = Math.abs(y - 31.5), groove = mod(x + v * 0.7, 8) < 2.5 || Math.abs(v - 11) < 1.5 || v < 1
    return [tone.black, groove ? 0 : 0.5 + (fine(x, y) - 0.5) * 0.3, groove || v > 29 ? 0 : 1]
  })
  part('wheel_alloy', [0.2, 4, { ...face, metal: 1 }], (x, y) => {
    const d = center(x, y), a = Math.atan2(y - 31.5, x - 31.5), spoke = Math.abs(mod(a / (TAU / 5) + 0.5, 1) - 0.5) * d < 5
    if (d > 24) return [tone.black, 0.4 + (d > 30 ? -0.2 : 0), 0.7, { metal: 0, rough: 0.95 }]
    if (d < 6) return [tone.chrome, 0.7, 1]
    return spoke || d > 21 ? [[g3, g4, g5, white], 0.5, 0.8] : [tone.black, 0.15, 0, { rough: 0.7 }]
  })
  part('dashboard', [0.5, 2.5, { ...face, glow: 0.8 }], (x, y) => {
    const dial = [[17, 24], [46, 24]].map(([cx, cy]) => [center(x, y, cx, cy), x - cx, y - cy]).sort((m, n) => m[0] - n[0])[0], [d, u, v] = dial
    if (d < 12) return d > 10.5 ? [tone.chrome, 0.7, 0.7, { metal: 1 }] : Math.abs(u + v) < 1.2 && u > 0 ? [[r3], 0, 0.1, { glow: r3 }] : d > 7.5 && v < 5 && mod(Math.atan2(v, u) * 5, 1) < 0.3 ? [[b6], 0, 0.1, { glow: b5 }] : [tone.black, 0.1, 0]
    const slot = box(x, y, 8, 46, 55, 55)
    return slot > 0 ? [tone.black, mod(y, 3) === 0 ? 0 : 0.6, mod(y, 3) === 0 ? 0 : 0.5] : [tone.black, 0.45 + (fine(x, y) - 0.5) * 0.5, 0.9]
  })
  part('bus_side', [0.2, 1.4, strip], (x, y) => {
    const win = box(mod(x, 32), y, 2, 8, 29, 29)
    return win > 0 ? [[ink, b1, b2, b4], 0.3 + (mod(x + y, 32) < 7 ? 0.5 : 0), 0, { rough: 0.05 }] : y > 40 && y < 47 ? [[g6, white], 0.6, 0.7] : [[r1, r2, r3], 0.5 + gleam(y - 22) * 0.3, y === 34 || y === 60 ? 0.3 : 0.7]
  })
  part('container_side', [0.5, 4, { metal: 0.4 }], (x, y) => {
    const i = mod(x, 16), h = clamp(Math.abs(i - 7.5) - 2.5, 0, 3) / 3
    return rough(x, y) > 0.7 ? [tone.rust, 0.4, h, { rough: 0.95, metal: 0 }] : [[a1, r2, r3, a2], 0.35 + h * 0.15, h]
  })
  part('aircraft_skin', [0.25, 0.5, { metal: 1 }], (x, y) => {
    const seam = y === 0 || x === 0, rivet = (mod(x, 4) === 2 && (y === 3 || y === 61)) || (mod(y, 4) === 2 && (x === 3 || x === 61))
    return [tone.steel, 0.65 + (hair(x, y) - 0.5) * 0.25, seam ? 0 : rivet ? 1 : 0.6]
  })
}

section('structure')
{
  const bar = (x, y, w, list) => list.some(([x0, y0, x1, y1]) => {
    const ex = x1 - x0, ey = y1 - y0, k = clamp(((x - x0) * ex + (y - y0) * ey) / (ex * ex + ey * ey), 0, 1)
    return Math.hypot(x - x0 - ex * k, y - y0 - ey * k) < w
  })
  // Trusses repeat sideways. Holes are clear, so one flat face gives the whole frame
  const truss = (name, ramp, w, opts, bolts) => part(name, [0.5, 3, { ...strip, alpha: 'cutout', ...opts }], (x, y) => {
    const rail = y < 9 || y > 54, web = bar(x, y, w, [[0, 58, 32, 5], [32, 5, 64, 58]]) || Math.abs(x - 32) < w * 0.6 || x < w * 0.6 || x > 63.5 - w * 0.6
    const node = Math.min(center(x, y, 32, 6), center(x, y, 0, 57), center(x, y, 64, 57)) < 10, bolt = bolts && lattice(x, y, 8, 8, 4, 4) < 1.5
    return [ramp, 0.45 + (bolts ? (rough(x, y) - 0.5) * 0.4 : (hair(rail ? x : y, rail ? y : x) - 0.5) * 0.7), (node ? 1 : rail ? 0.8 : 0.5) + (bolt && (rail || node) ? 0.3 : 0), { alpha: rail || web || node ? 1 : 0 }]
  })
  truss('truss_steel', tone.iron, 3.2, { metal: 1 }, true)
  truss('truss_steel_red', [r1, r1, r2, r3], 3.2, { metal: 0.3 }, true)
  truss('truss_wood', tone.oak, 4.2, {}, false)
  const girder = (name, ramp, opts = {}) => part(name, [0.5, 4, { ...strip, ...opts }], (x, y) => {
    const e = Math.min(y, 63 - y), rivet = lattice(x, y, 8, 64, 4, 5) < 1.8 || lattice(x, y, 8, 64, 4, 58) < 1.8, rib = mod(x, 32) < 4
    return [ramp, 0.45 + (rough(x, y) - 0.5) * 0.35, e < 11 ? (rivet ? 1.2 : 1) : rib ? 0.7 : 0.2]
  })
  girder('girder_steel', tone.iron, { metal: 1 })
  girder('girder_red', [r1, r1, r2, r3])
  girder('girder_green', [ink, gr1, gr1, gr2])
  part('steel_riveted', [0.45, 1.4, { metal: 1 }], (x, y) => {
    const e = Math.min(fold(x, 32), fold(y, 32)), rivet = lattice(x, y, 8, 8, 4, 4) < 1.7 && e < 8 && e > 1
    return [tone.iron, 0.5 + (soft(x, y) - 0.5) * 0.5, e === 0 ? 0 : rivet ? 1 : 0.5]
  })
  part('catwalk', [0.5, 2.5, { metal: 1, alpha: 'cutout' }], (x, y) => {
    const solid = mod(y, 8) < 2 || mod(x, 16) < 2
    return [tone.steel, 0.5, mod(y, 8) < 2 ? 1 : 0.7, { alpha: solid ? 1 : 0 }]
  })
  part('stair_tread', [0.6, 1.5, { ...strip, metal: 0.6 }], (x, y) => (y > 48 ? [[a2, a3, a4], 0.5, 1, { metal: 0 }] : [tone.iron, 0.45, lattice(x, y, 8, 8, 4, 4) < 2 ? 0.9 : 0.4]))
  const pipes = (name, ramp, opts) => part(name, [0.4, 8, opts], (x, y) => {
    const i = mod(y, 16) - 7.5, band = mod(x + Math.floor(y / 16) * 21, 64) < 6
    return Math.abs(i) > 7 ? [tone.black, 0.1, 0] : [ramp, 0.42 + (hair(x, y) - 0.5) * 0.2, dome(i, band ? 8.4 : 7.2) + (band ? 0.15 : 0)]
  })
  pipes('pipes_steel', tone.steel, { metal: 1 })
  pipes('pipes_copper', [n1, a1, a2, n3, n5], { metal: 1 })
  pipes('pipes_painted', [ink, gr1, gr2, gr3], {})
  part('cable_bundle', [0.7, 6, strip], (x, y) => {
    const j = Math.floor((y + Math.sin(x * tau * 2) * 2) / 5.4), i = mod(y + Math.sin(x * tau * 2) * 2, 5.4) - 2.4
    return mod(x, 32) < 3 ? [[g5, white], 0.5, 1.1] : [[[ink, g1, g2], [r1, r2, r3], [b1, b2, b3], [ink, g1, g2], [a2, a3, a4], [gr1, gr2, gr3]][mod(j, 6)], 0.5, dome(i, 3)]
  })
  part('rebar_concrete', [0.9, 3], (x, y) => {
    const broken = soft(x, y) > 0.56, rod = fold(x - 8, 32) < 2 || fold(y - 8, 32) < 2
    return broken ? (rod ? [tone.rust, 0.45 + (mod(x + y, 4) < 2 ? 0.2 : 0), 0.5, { metal: 0.4 }] : [tone.stone, 0.15 + rough(x, y) * 0.4, rough(x, y) * 0.3]) : [tone.stone, 0.6 + (fine(x, y) - 0.5) * 0.3, 1]
  })
  part('breeze_block', [0.95, 1.6], (x, y) => {
    const row = Math.floor(y / 16), gap = mod(y, 16) === 15 || mod(x + row * 16, 32) === 31
    return [tone.stone, gap ? 0.1 : 0.35 + fine(x, y) * 0.4, gap ? 0 : 0.7 + fine(x, y) * 0.3]
  })
  part('insulation_foil', [0.15, 2, { metal: 1 }], (x, y) => {
    const c = crease(x, y)
    return [[a1, a3, a4, white], 0.2 + c.id * 0.7, c.id * 0.6 + c.gap]
  })
}

section('tech')
{
  part('circuit_board', [0.5, 1], (x, y) => {
    const chip = Math.max(box(x, y, 10, 10, 27, 27), box(x, y, 40, 36, 57, 47)), pin = (box(x, y, 8, 8, 29, 29) > 0 && mod(x + 1, 3) === 0 && mod(y + 1, 3) !== 9 && (x < 10 || x > 27 || y < 10 || y > 27)) || (box(x, y, 40, 33, 57, 50) > 0 && mod(x, 3) === 0)
    if (chip > 0) return [tone.black, box(x, y, 13, 14, 22, 15) > 0 ? 0.9 : 0.35, 1]
    if (pin) return [tone.chrome, 0.6, 0.6, { metal: 1 }]
    const track = [4, 34, 52].some(c => Math.abs(y - c - (x > 30 ? Math.min(6, x - 30) : 0)) < 1) || [34, 61].some(c => Math.abs(x - c) < 1), pad = lattice(x, y, 16, 16, 2, 2) < 2
    return pad ? [tone.gold, 0.6, 0.5, { metal: 1, rough: 0.25 }] : track ? [[gr2, gr3], 0.7, 0.35] : [[ink, gr1, gr1], 0.65, 0.2]
  })
  const unit = (x, y, at) => {
    const j = mod(y, 16)
    return x < 3 || x > 60 ? [tone.steel, 0.5, 1, { metal: 1 }] : j === 0 ? [tone.black, 0, 0] : at(x, j, Math.floor(y / 16))
  }
  part('server_rack', [0.5, 3, { ...face, glow: 1 }], (x, y) => unit(x, y, (i, j, k) => {
    const led = j === 5 && i > 44 && mod(i, 3) === 0, on = random(i * 7 + k * 31)()
    if (led) return on > 0.2 ? [[[gr3, gr4], [a3, a4], [b4, b5]][on > 0.9 ? 1 : on > 0.75 ? 2 : 0], 0.8, 0.7, { glow: on > 0.9 ? a3 : on > 0.75 ? b4 : gr3 }] : [[ink], 0, 0.7]
    return i < 42 && j > 3 && j < 13 ? [tone.black, mod(i + (j % 2), 2) ? 0.1 : 0.55, mod(i + (j % 2), 2) ? 0.1 : 0.6] : [tone.black, 0.5, 0.8]
  }))
  const key = (x, y, w, h) => Math.min(mod(x, w), w - 2 - mod(x, w), mod(y, h), h - 2 - mod(y, h))
  part('keyboard', [0.55, 2, face], (x, y) => {
    const row = Math.floor(y / 11), space = row === 5 && x > 14 && x < 47, e = space ? Math.min(x - 15, 46 - x, mod(y, 11), 9 - mod(y, 11)) : key(x + row * 3, y, 8, 11)
    return e < 0 ? [tone.black, 0.1, 0] : [[n3, n4, n5, g6], e === 2 && !space && mod(x * 5 + row, 3) ? 0.15 : 0.65, up(e + 1, 2)]
  })
  part('keypad', [0.4, 2, { ...face, glow: 0.8 }], (x, y) => {
    if (y < 16) return Math.min(x - 6, 57 - x, y - 4, 13 - y) >= 0 ? [[ink, gr1, gr3], mod(x, 7) < 4 && y > 5 && y < 12 && (y === 6 || y === 11 || mod(x, 7) === 3) ? 1 : 0.2, 0, { glow: mod(x, 7) < 4 && y > 5 && y < 12 && (y === 6 || y === 11 || mod(x, 7) === 3) ? gr3 : null }] : [tone.iron, 0.5, 0.6]
    const i = mod(x, 21) - 10, j = mod(y - 16, 12) - 5.5, on = Math.abs(i) < 8 && Math.abs(j) < 4.5
    return on ? [tone.steel, Math.abs(i) < 2 && Math.abs(j) < 2 ? 0.05 : 0.7, 1] : [tone.iron, 0.3, 0.4]
  })
  const lights = [[r2, r3, r3], [a2, a3, a3], [gr2, gr3, gr3], [b3, b4, b4], [g5, white, white]]
  part('control_panel', [0.45, 2, { ...face, glow: 1 }], (x, y) => {
    if (y < 26) {
      const d = Math.min(center(x, y, 13, 13), center(x, y, 50, 13)), s = box(x, y, 25, 4, 38, 21)
      if (s > 0) return [[ink, gr1, gr3], Math.abs(y - 12 - Math.sin(x * 0.9) * 5) < 1 ? 1 : 0.15, 0, { glow: Math.abs(y - 12 - Math.sin(x * 0.9) * 5) < 1 ? gr3 : gr1, rough: 0.1 }]
      if (d < 9.5) return d > 8 ? [tone.black, 0.5, 1] : (x < 31 ? x - 13 === Math.floor((13 - y) * 0.6) : 50 - x === Math.floor((13 - y) * 0.9)) && y < 14 ? [[r2], 0, 0.3] : [[n5, white], d > 5.5 && y < 13 && mod(x, 3) === 0 ? 0 : 0.7, 0.2, { glow: n3 }]
      return [tone.stone, 0.4, 0.5]
    }
    const i = Math.floor(x / 8), j = Math.floor((y - 26) / 10), u = mod(x, 8) - 3.5, v = mod(y - 26, 10) - 4, q = random(i * 13 + j * 57 + 3)()
    if (j === 3) return Math.abs(u) < 1 && Math.abs(v) < 4 ? [tone.chrome, v < 0 === q > 0.5 ? 0.9 : 0.3, v < 0 === q > 0.5 ? 1 : 0.4, { metal: 1 }] : [tone.stone, 0.4, 0.5]
    if (Math.abs(u) < 3 && Math.abs(v) < 3) return [lights[Math.floor(q * 5)], q * 7 % 1 > 0.4 ? 0.8 : 0.2, 0.9, { glow: q * 7 % 1 > 0.4 ? lights[Math.floor(q * 5)][1] : null }]
    return [tone.stone, 0.4, 0.5]
  })
  const screen = (name, at) => part(name, [0.15, 0.5, { ...face, glow: 1 }], (x, y) => {
    const e = Math.min(x, y, 63 - x, 63 - y)
    if (e < 4) return [tone.iron, 0.5, 1, { rough: 0.6 }]
    const [ramp, t, glow] = at(x - 4, y - 4)
    return [ramp, t, 0, { glow }]
  })
  screen('screen_terminal', (x, y) => {
    const row = Math.floor(y / 6), q = random(row * 11 + 2), from = q() > 0.6 ? 8 : 2, len = 10 + q() * 36, on = row < 9 && mod(y, 6) > 0 && mod(y, 6) < 5 && x >= from && x < from + len && (mod(x - from, 4) < 3) && random(Math.floor((x - from) / 4) * 5 + row * 91 + mod(x - from, 4) * 3 + mod(y, 6) * 17)() > 0.35
    return on ? [[gr3, gr4], 0.8, gr3] : [[ink, gr1], mod(y, 2) ? 0.1 : 0.35, null]
  })
  screen('screen_radar', (x, y) => {
    const u = x - 27.5, v = y - 27.5, d = Math.hypot(u, v), a = mod(Math.atan2(v, u) / TAU + 0.12, 1), ring = Math.abs(mod(d, 9) - 8) < 0.6 || Math.abs(u) < 0.6 || Math.abs(v) < 0.6, blip = [[12, -9], [-8, 14], [-15, -6]].some(([m, n]) => Math.hypot(u - m, v - n) < 1.6)
    return d > 27 ? [[ink], 0, null] : blip ? [[gr4, white], 0.8, gr4] : ring ? [[gr2, gr3], 0.5, gr2] : [[ink, gr1, gr2, gr3], a > 0.6 ? (a - 0.6) * 2 : 0.1, a > 0.75 ? gr1 : null]
  })
  screen('screen_chart', (x, y) => {
    const bar = Math.floor(x / 8), h = 10 + random(bar * 5 + 1)() * 36, line = Math.abs(y - 22 - Math.sin(x * 0.22) * 8 + x * 0.14) < 1
    return line ? [[a3, a4], 0.8, a3] : mod(x, 8) > 1 && x < 55 && y > 54 - h ? [[b2, b3, b4], 1 - (y - 54 + h) / h, b2] : mod(y, 11) === 0 ? [[b1, b2], 0.5, b1] : [[ink, b1], 0.35, null]
  })
  screen('screen_static', (x, y) => [[ink, g1, g3, g5, white], random(x * 57 + y * 131)() * 0.9 + (mod(y, 2) ? 0 : 0.1), random(x * 57 + y * 131)() > 0.5 ? g3 : g1])
  screen('screen_error', (x, y) => {
    const t = stamp(['##..##', '##..##', '......', '.####.', '##..##', '#....#'])(Math.floor((x - 12) / 2), Math.floor((y - 8) / 2)), row = Math.floor((y - 28) / 5), text = y >= 28 && mod(y - 28, 5) < 2 && x > 11 && x < 46 - row * 6 && mod(x, 5) < 4
    return t || text ? [[g6, white], 0.8, b6] : [[b2, b2, b3], 0.3, b2]
  })
  part('led_matrix', [0.4, 1, { glow: 1 }], (x, y) => {
    const d = center(mod(x, 4), mod(y, 4), 1.5, 1.5), i = Math.floor(x / 4), j = Math.floor(y / 4), on = Math.abs(j - 7.5 - Math.sin(i * tau * 4) * 4.5) < 1.6
    return d < 1.8 ? [on ? [r3, a3] : [ink, r1], 0.6, 1, { glow: on ? r3 : null }] : [[ink], 0, 0]
  })
  part('vent_grille', [0.5, 3, { ...face, metal: 0.8 }], (x, y) => {
    const i = box(x, y, 6, 6, 57, 57), s = mod(y, 6)
    return i > 0 ? [tone.iron, s < 2 ? 0.05 : 0.45, s < 2 ? 0 : 0.3 + s / 10] : [tone.steel, Math.min(center(x, y, 3, 3), center(x, y, 60, 3), center(x, y, 3, 60), center(x, y, 60, 60)) < 1.8 ? 0.15 : 0.5, 0.9]
  })
  part('fan_housing', [0.5, 4, face], (x, y) => {
    const d = center(x, y), a = Math.atan2(y - 31.5, x - 31.5)
    if (d > 30 || d < 7) return [tone.black, 0.6, 1]
    if (Math.abs(mod(d, 8) - 4) < 0.8) return [tone.steel, 0.6, 1.1, { metal: 1 }]
    return [tone.black, 0.1 + mod(a / (TAU / 7) + d * 0.02, 1) * 0.6, mod(a / (TAU / 7) + d * 0.02, 1) * 0.6]
  })
  part('speaker_grille', [0.6, 3, face], (x, y) => {
    const d = center(x, y)
    return d > 29 ? [tone.black, 0.55, 1] : d > 25 ? [[ink, g1, g2], 0.6, 0.8] : d < 8 ? [tone.iron, 0.5, 0.2 + dome(d, 9) * 0.5] : [tone.black, 0.3 + (mod(d, 4) < 1 ? 0.3 : 0), (d - 8) / 26]
  })
  part('socket_plate', [0.35, 1.4, face], (x, y) => {
    const hole = [[18, 24], [45, 24]].some(([cx, cy]) => box(x, y, cx - 2, cy - 5, cx + 1, cy + 4) > 0) || center(x, y, 31.5, 43) < 4.5, e = Math.min(x, y, 63 - x, 63 - y), screw = Math.min(center(x, y, 8, 31.5), center(x, y, 55, 31.5)) < 3
    return hole ? [tone.black, 0.1, 0] : screw ? [tone.chrome, Math.abs(y - 31.5) < 1 ? 0.1 : 0.7, 0.7, { metal: 1 }] : [tone.white, 0.7, up(e + 1, 4)]
  })
  part('switch_panel', [0.35, 2, face], (x, y) => {
    const s = box(mod(x, 32), y, 8, 12, 23, 51)
    return s > 0 ? [tone.white, y < 32 ? 0.85 : 0.55, 0.4 + (y - 12) / 60] : [tone.white, 0.65, Math.min(x, y, 63 - x, 63 - y) < 2 ? 0.2 : 0.4]
  })
  part('heatsink', [0.35, 6, { metal: 1 }], (x, y) => [tone.steel, mod(x, 8) < 4 ? 0.6 : 0.15, mod(x, 8) < 4 ? 1 : 0])
  part('copper_coil', [0.3, 3, { metal: 1 }], (x, y) => [[n1, a1, a2, n3, n5], 0.45, dome(mod(y + x / 16, 4) - 1.5, 2.3)])
  part('solar_panel', [0.1, 0.4, { metal: 0.3 }], (x, y) => (fold(x, 32) === 0 || fold(y, 32) === 0 ? [tone.chrome, 0.6, 1, { metal: 1 }] : mod(x, 8) === 0 ? [[b3, g4], 0.5, 0.3] : [[ink, b1, b1, b2], 0.3 + soft(x + y, y) * 0.6, 0.2]))
  part('wall_outlet_data', [0.4, 2, { ...face, glow: 0.8 }], (x, y) => {
    const port = box(mod(x, 21), mod(y, 21), 4, 5, 16, 16), led = mod(y, 21) === 2 && mod(x, 21) > 4 && mod(x, 21) < 8
    return led ? [[gr3, a3], 0.2, 0.6, { glow: gr3 }] : port > 0 ? [tone.black, mod(y, 21) < 8 && mod(x, 2) ? 0.9 : 0.1, 0] : [tone.iron, 0.5, 0.6]
  })
  part('floor_raised', [0.55, 1], (x, y) => {
    const e = Math.min(fold(x, 32), fold(y, 32)), hole = Math.floor(x / 32) === Math.floor(y / 32) && e > 4 && mod(x, 4) < 2 && mod(y, 4) < 2
    return [tone.stone, e === 0 ? 0.05 : hole ? 0 : 0.5 + (fine(x, y) - 0.5) * 0.4, e === 0 || hole ? 0 : 1]
  })
  const label = (name, ramp, rows) => part(name, [0.5, 0.2, face], (x, y) => {
    const tri = y > 5 && y < 58 && Math.abs(x - 31.5) < (y - 5) * 0.56, rim = tri && (y > 53 || Math.abs(x - 31.5) > (y - 5) * 0.56 - 4.5)
    const mark = stamp(rows)(Math.floor((x - 20) / 3), Math.floor((y - 21) / 4))
    return [tri ? (rim || mark ? [ink] : ramp) : [g5, g6], 0.5, 0.5]
  })
  label('label_voltage', [a3], ['....##', '...##.', '..##..', '.####.', '...##.', '..##..', '..#...'])
  label('label_hazard', [a3], ['...##..', '...##..', '...##..', '...##..', '.......', '...##..', '...##..'])
}
