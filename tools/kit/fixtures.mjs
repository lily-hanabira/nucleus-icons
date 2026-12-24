// Parts of things found indoors: doors, windows, shelves, containers, tools, lamps, food and jewels.
// Most are one whole side of an object, to lay once over a box or wrap once round a cylinder
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, p4, n1, n2, n3, n4, n5, k1, k2, k3 } from '../lib.mjs'
import { range, mod, clamp, random } from '../pixels.mjs'
import { section, part, field, cells, cracks, tau } from '../texture-lib.mjs'
import { tone, fold, box, up, dome, lattice, center, grain, soft, rough, fine, hair } from './common.mjs'

const [, t2, t3] = ramps.teal
const face = { fit: 'face' }, metal = (h, t, extra) => [tone.iron, t ?? 0.5, h, { metal: 1, rough: 0.45, ...extra }], brass = (h, t = 0.55) => [tone.gold, t, h, { metal: 1, rough: 0.25 }]
const g = grain(2001, 6, 8, 0.9)
const upright = (x, y, ramp, h, shift = 0) => [ramp, 0.12 + g(y, x + shift) * 0.75, h]

const TWELFTH = Math.PI / 6
const spangle = cells(2031, 9, 9, { jitter: 1 }), dents = cells(2043, 9, 9, { jitter: 0.9 })

section('door')
{
  const panelled = (name, ramp, r, knob = brass) => part(name, [r, 3, face], (x, y) => {
    const e = Math.min(x, y, 63 - x, 63 - y), hits = [[9, 7, 28, 26], [35, 7, 54, 26], [9, 33, 28, 57], [35, 33, 54, 57]].map(b => box(x, y, ...b)), i = Math.max(...hits)
    if (center(x, y, 58, 33) < 2.6) return knob(1.2)
    return upright(x, y, ramp, e === 0 ? 0.4 : i > 0 ? (i < 4 ? 0.7 - i * 0.14 : 0.2 + up(i - 3, 4) * 0.4) : 0.8)
  })
  panelled('door_oak', tone.oak, 0.6)
  panelled('door_white', tone.pale, 0.4)
  panelled('door_green', [ink, gr1, gr1, gr2, gr3], 0.35)
  panelled('door_red', [r1, r1, r2, r3], 0.2)
  part('door_plank', [0.85, 3, face], (x, y) => {
    const strap = Math.min(Math.abs(y - 12), Math.abs(y - 51)), i = mod(x, 13)
    if (strap < 3 && x < 56 - strap * 2) return lattice(x, y - 12, 13, 39, 6, 0) < 1.6 ? metal(1.1, 0.8) : metal(0.95)
    const ring = center(x, y, 54, 33)
    if (ring < 5 && ring > 2.6) return metal(1.1, 0.6)
    return upright(x, y, tone.brown, i === 0 ? 0 : i === 1 || i === 12 ? 0.5 : 0.65, Math.floor(x / 13) * 17)
  })
  part('door_iron_bound', [0.5, 3, { ...face, metal: 1 }], (x, y) => {
    const band = fold(x, 32) < 4 || fold(y, 16) < 2, rivet = Math.min(lattice(x, y, 32, 16, 31.5, 15.5), lattice(x, y, 32, 16, 15.5, 15.5))
    return [tone.iron, 0.42 + (rough(x, y) - 0.5) * 0.5, rivet < 1.8 ? 1 : band ? 0.7 : 0.35]
  })
  part('door_glazed', [0.45, 2.5, { ...face, alpha: 'blend' }], (x, y) => {
    const i = box(x, y, 9, 6, 54, 38), bar = Math.abs(x - 31.5) < 1.5 || Math.abs(y - 22) < 1.5
    if (i > 2 && !bar) return [[b4, b5, b6, white], 0.45 + (mod(x + y, 40) < 8 ? 0.5 : 0), 0, { rough: 0.05, alpha: mod(x + y, 40) < 8 ? 0.45 : 0.25 }]
    const low = box(x, y, 11, 44, 52, 57)
    if (center(x, y, 58, 41) < 2.4) return brass(1.2)
    return upright(x, y, tone.cherry, low > 0 ? 0.35 + up(low - 2, 4) * 0.35 : 0.8)
  })
  part('door_fusuma', [0.85, 1.2, face], (x, y) => {
    const e = Math.min(x, y, 63 - x, 63 - y), pull = center(x, y, 56, 34), hill = 46 - Math.sin(x * 0.11) * 6 - Math.sin(x * 0.23 + 1) * 4
    if (e < 3) return [[ink, ink, g1, g2], 0.4, 1, { rough: 0.15 }]
    if (pull < 3.4) return pull < 2 ? [[ink, g1], 0.3, 0] : brass(0.7)
    return center(x, y, 20, 18) < 8 ? [[a2, a3, a4], 0.6, 0.3] : y > hill ? [[n2, gr1, gr2], 0.2 + (y - hill) / 30 + fine(x, y) * 0.3, 0.3] : [[n4, n5, white], 0.5 + (hair(x, y) - 0.5) * 0.7, 0.3]
  })
  part('door_bulkhead', [0.4, 4, { ...face, metal: 1, glow: 1 }], (x, y) => {
    const seam = Math.abs(x - 31.5 + (y > 24 && y < 40 ? (y < 32 ? y - 24 : 40 - y) : 0) * 0.8) < 1, e = Math.min(x, y, 63 - x, 63 - y), lamp = box(x, y, 26, 3, 37, 5)
    if (lamp > 0) return [[gr3, gr4], 0.8, 0.9, { metal: 0, glow: gr3 }]
    if (e < 8) return mod(x + y, 16) < 8 ? [[a2, a3], 0.6, 1, { metal: 0 }] : [[ink, g1], 0.4, 1, { metal: 0 }]
    return [tone.steel, 0.42 + (hair(x, y) - 0.5) * 0.3, seam ? 0 : fold(y - 4, 14) < 1 ? 0.35 : 0.6]
  })
  part('door_lift', [0.3, 2, { ...face, metal: 1 }], (x, y) => [tone.steel, 0.5 + (hair(y, x) - 0.5) * 0.35, Math.abs(x - 31.5) < 1 ? 0 : x < 4 || x > 59 || y < 4 ? 1 : 0.5])
  part('door_roller', [0.5, 3, { metal: 1 }], (x, y) => [tone.steel, 0.4 + (hair(x, y) - 0.5) * 0.25, dome(mod(y, 8) - 3, 4.4)])
  part('shutter_louvre', [0.5, 3, face], (x, y) => {
    const i = Math.max(box(x, y, 5, 5, 28, 58), box(x, y, 35, 5, 58, 58))
    return [[gr1, gr1, gr2, gr3], 0.45 + (hair(x, y) - 0.5) * 0.2, i > 0 ? mod(y, 5) / 5 * 0.8 : Math.abs(x - 31.5) < 1 ? 0 : 1]
  })
}

section('window')
{
  const glass = (x, y, lit, seed = 1) => {
    const on = lit && random(seed)() < lit
    return on ? [[b1, b2, b3, b5], 0.3 + soft(x, y) * 0.2, 0, { rough: 0.1, glow: [a1, a2, a3][Math.floor(random(seed + 9)() * 3)] }] : [[b1, b2, b3, b5], 0.15 + (mod(x + y, 32) < 9 ? 0.4 : 0) + soft(x, y) * 0.2, 0, { rough: 0.06 }]
  }
  part('window_sash', [0.5, 4, face], (x, y) => {
    const e = Math.min(x, 63 - x, y, 60 - y), sill = y > 57, pane = box(x, y, 7, 7, 56, 28), low = box(x, y, 7, 33, 56, 54)
    if (sill) return [tone.pale, 0.7, 1.2]
    const i = Math.max(pane, low)
    return i > 0 && Math.abs(x - 31.5) > 1.5 ? glass(x, y) : [tone.pale, 0.6, e < 4 ? 1 : 0.6]
  })
  part('window_arched', [0.6, 5, { ...face, alpha: 'blend' }], (x, y) => {
    const d = y < 32 ? center(x, y, 31.5, 32) : Math.abs(x - 31.5), in1 = d < 25 && y < 59, bar = Math.abs(x - 31.5) < 1.5 || (y >= 32 && mod(y - 32, 13) < 2) || (y < 32 && Math.abs(center(x, y, 31.5, 32) - 13) < 1)
    if (d > 31.5) return [tone.cream, 0.5, 0.5, { alpha: 0 }]
    if (!in1) return [tone.stone, 0.55 + (rough(x, y) - 0.5) * 0.5 - (y < 32 && mod(Math.atan2(y - 32, x - 31.5) * 5, 1.57) < 0.12 ? 0.4 : 0), 1, { rough: 0.9 }]
    return bar ? [tone.black, 0.6, 0.6, { metal: 1 }] : [[b4, b5, b6, white], 0.5 + soft(x, y) * 0.4, 0, { alpha: 0.35, rough: 0.06 }]
  })
  part('window_porthole', [0.35, 4, { ...face, metal: 1 }], (x, y) => {
    const d = center(x, y), bolt = Math.min(...range(0, 8).map(k => center(x, y, 31.5 + Math.cos(k * Math.PI / 4) * 25, 31.5 + Math.sin(k * Math.PI / 4) * 25)))
    if (d < 19) return [...glass(x, y).slice(0, 3), { rough: 0.05, metal: 0 }]
    if (bolt < 2.4) return brass(1.2, 0.7)
    return d < 30 ? brass(0.6 + dome(Math.abs(d - 25), 6) * 0.4, 0.45) : [tone.steel, 0.45 + (hair(x, y) - 0.5) * 0.3, 0.3]
  })
  // Fronts of buildings, to tile over a tower. Some rooms are lit
  const front = (name, at, opts) => part(name, [0.8, 3, { glow: 0.9, ...opts }], at)
  front('facade_brick', (x, y) => {
    const u = mod(x, 32), v = mod(y, 32), w = box(u, v, 9, 7, 22, 25), id = Math.floor(x / 32) + Math.floor(y / 32) * 2 + 3
    if (w > 2) return Math.abs(u - 15.5) < 1 || v === 16 ? [tone.pale, 0.6, 0.5] : glass(x, y, 0.5, id * 31)
    if (w > 0) return [tone.pale, 0.6, 0.6]
    if (v > 25 && v < 28 && u > 6 && u < 25) return [tone.stone, 0.75, 1.1]
    const row = Math.floor(y / 4), gap = mod(y, 4) === 3 || mod(x + (row % 2) * 4, 8) === 7
    return [[g3, r1, r2, r3], gap ? 0.05 : 0.45 + random(row * 17 + Math.floor((x + (row % 2) * 4) / 8))() * 0.35, gap ? 0.5 : 0.7]
  })
  front('facade_office', (x, y) => {
    const u = mod(x, 16), v = mod(y, 16), id = Math.floor(x / 16) + Math.floor(y / 16) * 4
    return u < 2 ? [tone.stone, 0.6, 1] : v < 5 ? [tone.stone, 0.45 + (fine(x, y) - 0.5) * 0.3, 0.8] : glass(x, y, 0.4, id * 13 + 5)
  })
  front('facade_curtain_wall', (x, y) => {
    const bar = mod(x, 16) === 0 || mod(y, 32) === 0
    return bar ? [tone.steel, 0.6, 1, { metal: 1, rough: 0.35 }] : mod(y, 32) > 25 ? [[ink, b1, b2], 0.5, 0.2, { rough: 0.1 }] : [[b1, b2, b3, b4, b5], 0.25 + (soft(x + y, y) - 0.3) * 0.9, 0, { rough: 0.04, ...(random(Math.floor(x / 16) * 7 + Math.floor(y / 32) * 29 + 3)() < 0.34 && { glow: mod(y, 32) < 4 ? n5 : a2 }) }]
  })
  front('facade_panel', (x, y) => {
    const u = mod(x, 32), v = mod(y, 32), w = box(u, v, 6, 8, 25, 22)
    return u === 0 || v === 0 ? [tone.stone, 0.1, 0] : w > 1 ? (u === 17 ? [tone.pale, 0.6, 0.4] : glass(x, y, 0.35, Math.floor(x / 32) * 7 + Math.floor(y / 32) * 3 + 2)) : [tone.sand, 0.5 + (soft(x, y) - 0.5) * 0.6 - (w < 0 && v > 22 && mod(x, 7) === 3 ? 0.12 : 0), w > 0 ? 0.5 : 0.9]
  })
  part('shopfront', [0.4, 3, { ...face, glow: 0.8 }], (x, y) => {
    if (y < 14) return [[r1, r2, r3], (y > 4 && y < 10 && x > 8 && x < 56 && mod(x * 3 + y * 5, 7) < 4) ? 1 : 0.4, 1]
    if (y > 54) return [tone.black, 0.5, 0.8]
    if (Math.abs(x - 42) < 1.5 || x < 2 || x > 61) return [tone.iron, 0.5, 0.8, { metal: 1 }]
    const goods = y > 38 && x < 40 && mod(x, 10) > 2 && y > 40 + mod(Math.floor(x / 10) * 5, 9)
    return goods ? [[[b2, b3], [gr2, gr3], [k1, k2], [a2, a3]][Math.floor(x / 10)], 0.6, 0.1, { glow: n1 }] : [[a3, a4, n5], 0.3 + y / 90, 0, { rough: 0.05, glow: a2 }]
  })
  const jali = (x, y) => {
    const d = Math.min(lattice(x, y, 32, 32, 0, 0), lattice(x, y, 32, 32, 16, 16)), a = Math.min(fold(x, 16), fold(y, 16), fold(x + y, 32), fold(x - y, 32))
    return a < 1.2 || Math.abs(d - 7) < 1.1
  }
  part('window_lattice_stone', [0.8, 3, { alpha: 'cutout' }], (x, y) => [tone.cream, 0.6 + (fine(x, y) - 0.5) * 0.3, jali(x, y) ? 1 : 0, { alpha: jali(x, y) ? 1 : 0 }])
  const asanoha = (x, y) => Math.min(fold(x, 16), fold(y, 16)) === 0 || Math.min(fold(x + y, 16), fold(x - y, 16)) === 0 || Math.min(fold(x + y * 2, 32), fold(x - y * 2, 32)) === 0
  part('lattice_kumiko', [0.65, 1.5, { alpha: 'cutout' }], (x, y) => [[n3, n4, n5], 0.5 + (fine(x, y) - 0.5) * 0.3, asanoha(x, y) ? 1 : 0, { alpha: asanoha(x, y) ? 1 : 0 }])
}

section('storage')
{
  const spines = [[r1, r2, r3], [b1, b2, b3], [gr1, gr2, gr3], [n1, n2, n3], [p1, p2, p3], [ink, g1, g2], [n3, n4, n5]]
  const shelves = (name, fill) => part(name, [0.75, 5, face], (x, y) => {
    const j = mod(y, 21)
    if (x < 3 || x > 60 || j > 17 || y < 1 || y > 62) return [tone.brown, 0.2 + hair(x, y) * 0.6, 1]
    return fill(x - 3, j, Math.floor(y / 21)) ?? [[ink, ink, n1], 0.15 + j / 60, 0]
  })
  const books = range(0, 3).map(s => {
    const q = random(2021 + s), row = []
    while (row.length < 58) {
      const w = 3 + Math.floor(q() * 4), top = 1 + Math.floor(q() * 7), c = Math.floor(q() * 7), gone = q() > 0.9
      for (const i of range(0, w)) row.push({ i, w, top, c, gone })
    }
    return row
  })
  shelves('shelf_books', (x, j, s) => {
    const b = books[s][x]
    if (!b || b.gone || j < b.top) return null
    return j === b.top + 3 || j === 14 ? [tone.gold, 0.5, 0.75] : [spines[b.c], b.i === 0 ? 0.75 : b.i === b.w - 1 ? 0.15 : 0.5, 0.5 + dome(b.i - (b.w - 1) / 2, b.w / 2 + 0.5) * 0.3]
  })
  const jars = [[a1, a2, a3], [gr1, gr2, gr3], [r1, r2, r3], [p1, p2, p3], [b2, b3, b4]]
  shelves('shelf_jars', (x, j, s) => {
    const k = Math.floor(x / 11.5), i = x - k * 11.5 - 5.5, tall = [5, 3, 7][(k + s) % 3]
    if (Math.abs(i) > 4 || j < tall) return null
    return j < tall + 2 ? (Math.abs(i) < 3 ? [tone.oak, 0.6, 0.8] : null) : [jars[(k * 2 + s) % 5], 0.75 - (i + 4) * 0.08 + (i < -1 && i > -3 ? 0.3 : 0), 0.4 + dome(i, 4.5) * 0.5, { rough: 0.1 }]
  })
  shelves('shelf_empty', () => null)
  part('drawers', [0.55, 3, face], (x, y) => {
    const j = mod(y, 21), e = box(x, j, 3, 2, 60, 19), pull = Math.abs(j - 10) < 1.5 && Math.abs(x - 31.5) < 7
    return pull ? brass(1.1) : [tone.oak, 0.15 + hair(x, y * 2) * 0.7, e > 0 ? 0.5 + up(e, 3) * 0.3 : e === 0 ? 0 : 0.6]
  })
  part('cupboard', [0.45, 2.5, face], (x, y) => {
    const u = mod(x, 32), e = box(u, y, 1, 2, 30, 61), i = box(u, y, 7, 8, 24, 55), knob = center(x, y, x < 32 ? 27 : 36, 32)
    return knob < 2.2 ? brass(1.1) : upright(x, y, [n2, n3, n4, n5], e <= 0 ? 0 : i > 0 ? 0.3 + up(i - 1, 3) * 0.1 : 0.8)
  })
  part('crate_wood', [0.85, 3, face], (x, y) => {
    const e = Math.min(x, y, 63 - x, 63 - y), brace = Math.abs(x - y) < 5, nail = Math.min(center(x, y, 4, 4), center(x, y, 59, 59), center(x, y, 4, 59), center(x, y, 59, 4))
    if (nail < 1.5) return metal(1)
    if (e < 9) return [tone.oak, 0.25 + (Math.min(x, 63 - x) < 9 ? hair(y, x) : hair(x, y)) * 0.7, e === 0 ? 0.6 : 1]
    return brace ? [tone.oak, 0.25 + hair(x + y, x - y) * 0.6, 0.75] : upright(x, y, tone.oak, mod(x, 11) === 0 ? 0 : 0.35)
  })
  part('crate_metal', [0.45, 3, { ...face, metal: 1 }], (x, y) => {
    const e = Math.min(x, y, 63 - x, 63 - y), corner = Math.min(x, 63 - x) < 14 && Math.min(y, 63 - y) < 14, mark = box(x, y, 24, 25, 39, 38)
    if (mark > 0) return (mod(x + y, 8) < 4 ? [[a2, a3], 0.6, 0.45, { metal: 0 }] : [[ink, g1], 0.4, 0.45, { metal: 0 }])
    return [[g1, gr1, g2, g3, g4], 0.45 + (rough(x, y) - 0.5) * 0.4, corner || e < 4 ? 1 : mod(y, 10) < 2 ? 0.2 : 0.45]
  })
  const hoop = (y, ...at) => at.some(c => Math.abs(y - c) < 3)
  part('barrel_side', [0.7, 2.5], (x, y) => {
    if (hoop(y, 8, 55) || hoop(y, 24, 39)) return lattice(x, y, 64, 16, 4, 7) < 1.7 ? metal(1.2, 0.8) : metal(1, 0.45)
    return upright(x, y, tone.oak, mod(x, 8) === 0 ? 0 : 0.5 + dome(mod(x, 8) - 4, 5) * 0.2, Math.floor(x / 8) * 11)
  })
  part('barrel_lid', [0.75, 2, face], (x, y) => {
    const d = center(x, y)
    if (d > 28) return metal(1)
    return center(x, y, 31.5, 44) < 3 ? [tone.mud, 0.8, 0.8] : [tone.oak, 0.15 + g(x, y + Math.floor(y / 11) * 13) * 0.75, mod(y, 11) === 0 ? 0 : d > 25 ? 0.8 : 0.5]
  })
  part('barrel_oil', [0.4, 2, { metal: 0.3 }], (x, y) => [[b1, b2, b3, b4], 0.4 + (soft(x, y) - 0.5) * 0.4, hoop(y, 2, 21, 42, 61) ? 1 : 0.4, rough(x, y) > 0.68 ? { rough: 0.9 } : {}])
  part('bucket_side', [0.4, 1.5, { metal: 1 }], (x, y) => [tone.steel, 0.5 + (spangle(x, y).id - 0.5) * 0.35, hoop(y, 2, 40) ? 1 : mod(x, 64) < 2 ? 0.8 : 0.4])
  part('chest_side', [0.7, 3, face], (x, y) => {
    const band = Math.abs(x - 12) < 4 || Math.abs(x - 51) < 4 || y < 4 || y > 59, lock = box(x, y, 26, 18, 37, 33)
    if (lock > 0) return center(x, y, 31.5, 25) < 2 ? [tone.black, 0, 0.6] : brass(1.3)
    if (Math.abs(y - 20) < 1) return [[ink], 0, 0]
    return band ? (lattice(x, y, 39, 12, 12, 8) < 1.7 ? metal(1.15, 0.85) : metal(0.95)) : [tone.cherry, 0.15 + hair(x, y * 2) * 0.75, mod(y, 13) === 0 ? 0.2 : 0.5]
  })
  part('basket_wicker', [0.9, 2], (x, y) => {
    const k = (Math.floor(x / 8) + Math.floor(y / 4)) % 2, i = mod(x, 8) - 3.5
    return [tone.mud, 0.45 + (k ? 0.1 : -0.1) + (hair(x, y) - 0.5) * 0.2, (k ? dome(i, 5) : 0.35 - dome(i, 5) * 0.3) * 0.6 + dome(mod(y, 4) - 1.5, 2.4) * 0.4]
  })
  part('sack', [0.95, 1.6], (x, y) => [tone.mud, 0.55 + ((x >> 1) + (y >> 1)) % 2 * 0.18 + (soft(x, y) - 0.5) * 0.5, soft(x, y) + ((x >> 1) + (y >> 1)) % 2 * 0.1])
  part('locker', [0.4, 2.5, { ...face, metal: 0.6 }], (x, y) => {
    const u = mod(x, 32), e = box(u, y, 1, 1, 30, 62), slot = u > 8 && u < 23 && y > 7 && y < 19 && mod(y, 4) === 0, handle = box(u, y, 24, 30, 26, 38)
    return handle > 0 ? [tone.chrome, 0.7, 1.1, { metal: 1 }] : [[b1, b2, b3, b4], 0.45 + (soft(x, y) - 0.5) * 0.2, e <= 0 || slot ? 0 : 0.7]
  })
}

section('hearth')
{
  part('anvil_iron', [0.4, 1, { metal: 1 }], (x, y) => [[ink, ink, g1, g2, g4], 0.3 + (rough(x, y) - 0.5) * 0.7 + (fine(x, y) > 0.72 ? 0.3 : 0), rough(x, y)])
  part('iron_wrought', [0.55, 1, { metal: 1 }], (x, y) => [tone.iron, 0.25 + dents(x, y).d * 0.5, dents(x, y).d])
  part('iron_cast', [0.7, 0.5, { metal: 0.8 }], (x, y) => [tone.black, 0.4 + (fine(x, y) - 0.5) * 0.6, fine(x, y)])
  const lump = cells(2041, 8, 8, { jitter: 1 })
  part('forge_coals', [0.9, 4, { glow: 1.2 }], (x, y) => {
    const c = lump(x, y), hot = soft(x, y) * 1.1 - c.gap * 0.9 + (c.id - 0.5) * 0.4
    return hot > 0.42 ? [[r2, a2, a3, a4], (hot - 0.4) * 2.4, c.gap, { glow: hot > 0.62 ? a3 : hot > 0.5 ? a2 : r2 }] : hot > 0.3 ? [[ink, r1, r2], 0.6, c.gap, { glow: r1 }] : [[ink, ink, g1, g2], 0.4 + c.id * 0.3, c.gap]
  })
  part('metal_hot', [0.5, 0.6, { glow: 1.2 }], (x, y) => [[r2, a2, a3, a4], soft(x, y) * 0.8 + 0.15, rough(x, y), { glow: soft(x, y) > 0.55 ? a3 : soft(x, y) > 0.4 ? a2 : r2 }])
  part('firebrick', [0.95, 2], (x, y) => {
    const row = Math.floor(y / 8), gap = mod(y, 8) === 7 || mod(x + (row % 2) * 8, 16) === 15
    return [[ink, n1, n2, n3], gap ? 0.05 : 0.3 + random(row * 7 + Math.floor((x + (row % 2) * 8) / 16))() * 0.4 + (rough(x, y) - 0.5) * 0.6, gap ? 0 : 0.7 + rough(x, y) * 0.3]
  })
  part('soot', [1, 0.6], (x, y) => [[ink, ink, g1, n1], soft(x, y) * 0.6 + fine(x, y) * 0.3, fine(x, y)])
  part('pot_clay', [0.85, 1], (x, y) => {
    const band = y > 13 && y < 24
    return [[n1, a1, a1, n2, n3], band ? (Math.abs(mod(x, 16) - 7.5) + (y - 14) < 9 ? 0.95 : 0.2) : 0.5 + (hair(x, y * 2) - 0.5) * 0.4, mod(y, 5) / 12 + (band ? 0.6 : 0.3)]
  })
  part('pot_copper', [0.25, 0.8, { metal: 1 }], (x, y) => [[a1, a2, n3, n4, white], 0.4 + (dents(x, y).d - 0.4) * 0.6, dents(x, y).d])
  part('pot_iron', [0.6, 0.6, { metal: 0.9 }], (x, y) => [tone.black, 0.45 + (rough(x, y) - 0.5) * 0.5, Math.abs(y - 8) < 2 || Math.abs(y - 40) < 1 ? 1 : rough(x, y) * 0.5])
  part('broom_bristles', [1, 2.5], (x, y) => [tone.mud, y > 4 && y < 11 ? (mod(y, 2) ? 0.1 : 0.3) : 0.2 + hair(y, x * 3) * 0.75, y > 4 && y < 11 ? 0.9 : hair(y, x * 3)])
  part('brush_bristles', [1, 2], (x, y) => [[n3, n4, n5], lattice(x, y, 8, 8, 4, 4) < 3 ? 0.7 + (fine(x, y) - 0.5) * 0.4 : 0.1, lattice(x, y, 8, 8, 4, 4) < 3 ? 1 : 0])
}

section('bathroom')
{
  part('drain', [0.25, 2, { ...face, metal: 1 }], (x, y) => {
    const d = center(x, y), hole = d < 24 && d > 5 && Math.cos(Math.atan2(y - 31.5, x - 31.5) * 8) > 0.25 && Math.abs(d - 15) > 2
    return [tone.chrome, hole ? 0 : 0.6, hole ? 0 : d > 28 ? 1 : 0.7]
  })
  part('basin', [0.08, 5, face], (x, y) => {
    const d = center(x, y) / 31
    return d < 0.12 ? [tone.iron, 0.2, 0, { metal: 1 }] : [[g4, g5, g6, white], 0.72, d > 0.9 ? 1 : (d / 0.9) ** 2 * 0.9]
  })
  part('sink_steel', [0.25, 4, { ...face, metal: 1 }], (x, y) => {
    const i = box(x, y, 5, 5, 58, 58), d = center(x, y)
    return d < 5 ? [tone.iron, d < 3 ? 0 : 0.5, 0] : [tone.chrome, 0.5 + (hair(x, y) - 0.5) * 0.35, i > 0 ? 0.7 - up(i, 8) * 0.6 : 1]
  })
  part('mirror', [0.03, 0.2, { ...face, metal: 1 }], (x, y) => {
    const e = Math.min(x, y, 63 - x, 63 - y)
    return e < 4 ? brass(1) : [[g4, b6, white], 0.5 + (mod(x + y, 64) > 20 && mod(x + y, 64) < 32 ? 0.45 : 0) + soft(x, y) * 0.15, 0.2]
  })
  part('radiator', [0.35, 5], (x, y) => [tone.white, 0.5 + (Math.abs(y - 8) < 2 || Math.abs(y - 55) < 2 ? 0.1 : 0), y < 3 || y > 60 ? 0.2 : dome(mod(x, 8) - 3.5, 3.6)])
}

section('lighting')
{
  const glowing = (name, ramp, glow, at, opts = {}) => part(name, [0.8, 1, { glow: 1, ...opts }], at ?? ((x, y) => [ramp, 0.35 + (1 - Math.abs(y - 31.5) / 32) * 0.6 + (fine(x, y) - 0.5) * 0.15, fine(x, y), { glow: glow[Math.min(glow.length - 1, Math.floor((1 - Math.abs(y - 31.5) / 32) * glow.length))] }]))
  glowing('lamp_shade', [n3, a4, n5, white], [a2, a3, a4])
  glowing('lamp_shade_green', [gr1, gr2, gr3, gr4], [gr1, gr2, gr3])
  glowing('lamp_paper', null, null, (x, y) => mod(y, 8) === 0 ? [[n2, n3], 0.6, 1, { glow: a1 }] : [[a4, n5, white], 0.4 + (hair(x, y) - 0.5) * 0.4 + dome(y - 31.5, 34) * 0.4, dome(mod(y, 8) - 4, 5) * 0.6, { glow: y > 12 && y < 52 ? a4 : a3 }], { depth: 1 })
  glowing('lamp_paper_red', null, null, (x, y) => {
    const d = center(x, y)
    if (mod(y, 8) === 0) return [[r1], 0, 1, { glow: r1 }]
    return d < 16 && (Math.abs(x - 31.5) < 2 || Math.abs(y - 31.5) < 2 || Math.abs(d - 13) < 2) ? [[ink, g1], 0.5, 0.4] : [[r2, r3, a2], 0.3 + dome(y - 31.5, 34) * 0.5, dome(mod(y, 8) - 4, 5) * 0.6, { glow: y > 12 && y < 52 ? r3 : r2 }]
  })
  glowing('light_bulb', [a3, a4, white, white], [a3, a4, white])
  glowing('light_panel', null, null, (x, y) => Math.min(x, y, 63 - x, 63 - y) < 3 ? [tone.white, 0.6, 1] : [[g6, white], 0.7 + (fold(x, 4) === 0 || fold(y, 4) === 0 ? -0.3 : 0), 0.3, { glow: fold(x, 4) === 0 || fold(y, 4) === 0 ? g5 : white }], { ...face })
  glowing('light_tube', null, null, (x, y) => Math.abs(mod(y, 32) - 15.5) < 5 ? [[b6, white], 1 - Math.abs(mod(y, 32) - 15.5) / 8, 1, { glow: Math.abs(mod(y, 32) - 15.5) < 3 ? white : b6 }] : [tone.white, 0.35, 0.2], { fit: 'strip' })
  const neon = (name, ramp, glow) => glowing(name, null, null, (x, y) => {
    const d = Math.abs(mod(y, 32) - 15.5)
    return d < 3 ? [ramp, 1 - d / 6, 1, { glow: d < 1.6 ? glow[0] : glow[1] }] : [[ink, g1], 0.3 + up(8 - d, 8) * 0.4, 0, d < 9 ? { glow: glow[2] } : {}]
  }, { fit: 'strip' })
  neon('neon_pink', [k1, k2, white], [k3, k2, p1])
  neon('neon_blue', [b3, b5, white], [b6, b4, b1])
  neon('neon_green', [gr3, gr4, white], [gr4, gr3, gr1])
  part('chandelier_crystal', [0.04, 4, { alpha: 'blend', glow: 0.5 }], (x, y) => {
    const row = Math.floor(y / 16), u = Math.abs(mod(x + (row % 2) * 4, 8) - 3.5), v = mod(y, 16), w = v < 3 ? v + 0.5 : (16 - v) * 0.32
    return u < w ? [[b4, b5, b6, white], 0.8 - u * 0.22 + (mod(x, 8) < 4 ? 0.2 : -0.15), 1 - u * 0.2, { alpha: 0.75, glow: u < 1 ? a4 : n3 }] : [[b6, white], 0.5, 0, { alpha: v === 0 ? 0.6 : 0 }]
  })
  part('lantern_glass', [0.15, 3, { ...face, glow: 1 }], (x, y) => {
    const e = Math.min(x, y, 63 - x, 63 - y), bar = e < 6 || Math.abs(x - 31.5) < 2 || Math.abs(y - 31.5) < 2, d = center(x, y, 31.5, 40)
    return bar ? metal(1) : [[a1, a2, a3, a4, white], 1 - d / 40, 0, { glow: d < 10 ? a4 : d < 20 ? a3 : d < 30 ? a2 : a1 }]
  })
}

section('decor')
{
  const framed = (x, y, w, art) => {
    const e = Math.min(x, y, 63 - x, 63 - y)
    return e < w ? brass(0.6 + dome(e - w / 2, w / 2) * 0.5, 0.5 + (mod(x + y, 6) < 3 ? 0.08 : 0)) : art()
  }
  part('painting_landscape', [0.5, 2, face], (x, y) => framed(x, y, 7, () => {
    const far = 30 + Math.sin(x * 0.2) * 4, hill = 40 - Math.sin(x * 0.09 + 1) * 6
    return center(x, y, 45, 17) < 4 ? [[a4], 0, 0.3] : y > hill ? [[gr1, gr2, gr3], 0.3 + fine(x, y) * 0.5, 0.3] : y > far ? [[b2, b3], 0.5, 0.3] : [[b4, k3, a4], (y - 7) / 25, 0.3]
  }))
  part('painting_portrait', [0.4, 2, face], (x, y) => framed(x, y, 8, () => {
    const head = Math.hypot((x - 31.5) * 1.25, y - 26)
    if (head < 8) return [[n2, n3, n4], 0.8 - (x - 24) * 0.04, 0.3]
    if (head < 11 && y < 30) return [[ink, n1], 0.5, 0.3]
    return y > 36 && Math.abs(x - 31.5) < (y - 34) * 1.1 ? (Math.abs(x - 31.5) < 3 && y < 46 ? [[n5, white], 0.5, 0.3] : [[r1, r2], 0.3 + fine(x, y) * 0.4, 0.3]) : [[ink, n1, n1], soft(x, y), 0.3]
  }))
  part('clock_face', [0.4, 1.5, { ...face, glow: 0.2 }], (x, y) => {
    const d = center(x, y), a = Math.atan2(y - 31.5, x - 31.5), tick = d > 20 && d < 25 && Math.abs(mod(a / TWELFTH + 0.5, 1) - 0.5) < 0.12
    const hand = (angle, len, w) => {
      const s = (x - 31.5) * Math.cos(angle) + (y - 31.5) * Math.sin(angle), o = -(x - 31.5) * Math.sin(angle) + (y - 31.5) * Math.cos(angle)
      return s > -2 && s < len && Math.abs(o) < w
    }
    if (d > 27) return d < 31.5 ? brass(1) : [tone.brown, 0.3 + hair(x, y) * 0.5, 0.2]
    return tick || hand(-2.6, 12, 1.4) || hand(-0.55, 19, 1) ? [tone.black, 0.2, 0.6] : [[n5, white], 0.7, 0.4, { glow: n2 }]
  })
  part('scroll_hanging', [0.9, 1, face], (x, y) => {
    if (y < 4 || y > 59) return [tone.brown, 0.5, 1]
    if (x < 10 || x > 53) return [[b1, b2], 0.4 + ((x + y) % 4 < 2 ? 0.3 : 0), 0.5]
    const stroke = Math.abs(x - 32 - Math.sin(y * 0.25) * 4) < 2.4 - Math.abs(y - 27) / 20 && y > 12 && y < 44, dash = Math.abs(y - 22 - (x - 32) * 0.2) < 1.6 && Math.abs(x - 32) < 10, seal = box(x, y, 42, 47, 47, 52) > 0
    return seal ? [[r2, r3], 0.3, 0.5] : stroke || dash ? [tone.black, 0.2, 0.5] : [[n4, n5, white], 0.6 + (fine(x, y) - 0.5) * 0.4, 0.5]
  })
  part('poster', [0.5, 0.2, face], (x, y) => {
    if (Math.min(x, y, 63 - x, 63 - y) < 2) return [[g6, white], 0.7, 0.5]
    if (y > 48) return [y > 51 && y < 56 && x > 10 && x < 53 && mod(x, 7) < 5 ? [a4] : [ink], 0, 0.5]
    const d = center(x, y, 32, 30)
    return d < 15 && !(y > 30 && mod(y, 4) < 1 + (y - 30) / 8) ? [[k1, r3, a3], (46 - y) / 32, 0.5] : [[p1, p1, p2, k1], y / 50, 0.5]
  })
  part('banner', [0.95, 1.5, { ...face, alpha: 'cutout' }], (x, y) => {
    const cut = y > 63 - Math.abs(x - 31.5) * 0.45 ? 0 : 1, d = center(x, y, 31.5, 26), shield = Math.abs(x - 31.5) < 12 - Math.max(0, y - 30) * 0.9 && y > 14
    const s = Math.sin(x * 0.28) * 0.5 + 0.5
    return [Math.min(x, 63 - x) < 4 || y < 4 ? [a1, a2, a3] : shield ? (Math.abs(x - 31.5) < 2 || Math.abs(y - 25) < 2 ? [r1, r2] : [a2, a3, a4]) : [r1, r2, r3], 0.35 + s * 0.3, s, { alpha: cut }]
  })
}

section('food')
{
  // Skins run from the stalk at the top to the base, to wrap round a ball
  const skin = (name, ramp, at, r = 0.3) => part(name, [r, 0.5], (x, y) => at(x, y, ramp))
  const speck = cells(2051, 14, 14, { jitter: 1 })
  skin('apple_red', [r1, r2, r3, a3], (x, y, c) => [c, 0.35 + hair(y, x) * 0.35 + (y < 12 ? (12 - y) / 14 : 0) + (speck(x, y).d < 0.1 ? 0.4 : 0), 0.5])
  skin('apple_green', [gr2, gr3, gr4, a4], (x, y, c) => [c, 0.35 + soft(x, y) * 0.4 + (speck(x, y).d < 0.1 ? 0.3 : 0), 0.5])
  skin('orange', [a1, a2, a2, a3], (x, y, c) => [c, 0.5 + (soft(x, y) - 0.5) * 0.4, speck(x, y).d], 0.45)
  skin('lemon', [a2, a3, a4, a4], (x, y, c) => [c, 0.5 + (soft(x, y) - 0.5) * 0.4, speck(x, y).d], 0.4)
  skin('banana', [n1, a3, a4, a4], (x, y, c) => [c, (y < 5 || y > 58) ? 0.1 : mod(x, 16) === 0 ? 0.4 : rough(x, y) > 0.7 ? 0.1 : 0.72, 0.5], 0.5)
  skin('melon', [gr2, gr3, n4, n5], (x, y, c) => [c, Math.abs(rough(x, y) - 0.5) < 0.05 ? 1 : 0.35, Math.abs(rough(x, y) - 0.5) < 0.05 ? 1 : 0.3], 0.8)
  skin('watermelon', [gr1, gr2, gr3, gr4], (x, y, c) => [c, mod(x + (rough(x, y) - 0.5) * 12, 16) < 7 ? 0.05 : 0.75, 0.5])
  part('watermelon_flesh', [0.35, 0.3, face], (x, y) => {
    const d = center(x, y) / 31.5, seed = speck(x, y)
    return d > 0.95 ? [[gr1, gr2], 0.5, 0.5] : d > 0.86 ? [[gr4, white], 0.6, 0.5] : seed.d < 0.16 && seed.id > 0.5 && d > 0.3 ? [tone.black, 0.2, 0.5] : [[r2, r3, r4], 0.45 + fine(x, y) * 0.3, 0.5]
  })
  skin('strawberry', [r1, r2, r2, r3], (x, y, c) => (lattice(x, y, 8, 16, 0, 0) < 1.3 || lattice(x, y, 8, 16, 4, 8) < 1.3 ? [[a3, a4], 0.6, 0] : [c, 0.5, 0.7]), 0.35)
  skin('grapes', [p1, p1, p2, p4], (x, y, c) => {
    const d = Math.min(lattice(x, y, 16, 16, 0, 0), lattice(x, y, 16, 16, 8, 8))
    return [c, 0.4, dome(d, 7)]
  })
  skin('pumpkin', [a1, a1, a2, a3], (x, y, c) => [c, 0.45 + (hair(y, x) - 0.5) * 0.3, dome(mod(x, 16) - 7.5, 8.6)], 0.5)
  skin('cabbage', [gr2, gr3, gr4, white], (x, y, c) => [c, Math.abs(rough(y, x) - 0.5) < 0.04 ? 1 : 0.3 + soft(x, y) * 0.4, soft(x, y)], 0.5)
  skin('corn', [a2, a3, a4, a4], (x, y, c) => [c, 0.5 + (random(Math.floor(x / 8) * 9 + Math.floor(y / 8))() - 0.5) * 0.4, dome(Math.hypot(mod(x, 8) - 3.5, mod(y, 8) - 3.5), 4.8)], 0.35)
  skin('bread_crust', [n1, n2, n3, n4], (x, y, c) => {
    const slash = Math.abs(mod(x + y * 0.5, 32) - 16) < 3
    return [c, slash ? 0.95 : 0.35 + soft(x, y) * 0.5, slash ? 0.2 : 0.8 + (fine(x, y) - 0.5) * 0.2]
  }, 0.85)
  skin('bread_crumb', [n3, n4, n5, white], (x, y, c) => [c, speck(x, y).d < 0.25 ? 0.2 : 0.65, speck(x, y).d < 0.25 ? 0 : 1], 0.95)
  const holes = cells(2053, 4, 4, { jitter: 1 })
  skin('cheese', [a2, a3, a4, n5], (x, y, c) => {
    const h = holes(x, y), r = 0.1 + h.id * 0.22
    return [c, h.d < r ? 0.25 : 0.65, h.d < r ? h.d / r * 0.6 : 1]
  }, 0.45)
  skin('meat', [r1, r2, r3, r4, white], (x, y, c) => [c, Math.abs(rough(x, y * 2) - 0.5) < 0.035 ? 0.95 : 0.2 + soft(x, y) * 0.5, soft(x, y)], 0.35)
  skin('cake', [n1, n2, n3, k3], (x, y, c) => (y < 12 + Math.sin(x * tau * 4) * 3 ? [[k2, k3, white], 0.7, 1] : Math.abs(y - 38) < 3 ? [[k1, k2], 0.6, 0.8] : [[n2, n3, n4], 0.5 + (fine(x, y) - 0.5) * 0.8, fine(x, y) * 0.5]), 0.7)
}

section('jewel')
{
  // The top of a cut stone, to lay over a faceted shape, and stones that are polished smooth
  const cut = (name, ramp, glow = 0.2, r = 0.04) => part(name, [r, 3, { ...face, glow, lift: 0.2 }], (x, y) => {
    const d = center(x, y), a = mod(Math.atan2(y - 31.5, x - 31.5) / (Math.PI / 4), 8), k = Math.floor(a), m = Math.abs(a - k - 0.5), flat = d * Math.cos((a - k - 0.5) * Math.PI / 4)
    const side = random(k * 7 + (flat < 14 ? 90 : flat < 22 ? (m < 0.25 ? 40 : 60) : 3))(), t = flat < 14 ? 0.62 + (x + y < 58 ? 0.25 : 0) : 0.15 + side * 0.75
    return [ramp, t, flat < 14 ? 1 : 1 - (flat - 14) / 24, t > 0.6 ? { glow: ramp[Math.max(0, ramp.length - 3)] } : {}]
  })
  cut('gem_ruby', [r1, r1, r2, r3, r4, white])
  cut('gem_sapphire', [b1, b1, b2, b3, b4, white])
  cut('gem_emerald', [gr1, gr1, gr2, gr3, gr4, white])
  cut('gem_diamond', [g3, b4, b5, b6, white, white], 0.1, 0.03)
  cut('gem_topaz', [a1, a1, a2, a3, a4, white])
  cut('gem_amethyst', [p1, p1, p2, p3, p4, white])
  const band = (name, ramp, at, r, opts) => part(name, [r, 0.1, { lift: 0.1, ...opts }], (x, y) => [ramp, at(x, y), 0.5])
  band('pearl', [k3, g5, g6, white], (x, y) => 0.55 + (soft(x, y) - 0.5) * 0.8, 0.18)
  band('jade', [gr1, gr2, gr3, gr4], (x, y) => 0.5 + (soft(x + y, y) - 0.5) * 1, 0.2)
  band('opal', [b4, t3, gr4, a4, k3, white], (x, y) => 0.5 + Math.sin(rough(x, y) * 15) * 0.5, 0.1)
  band('malachite', [gr1, gr1, gr2, gr3], (x, y) => 0.5 + Math.sin(soft(x, y) * 34) * 0.45, 0.2)
  band('lapis', [b1, b1, b2, a3], (x, y) => (fine(x, y) > 0.74 ? 1 : 0.15 + soft(x, y) * 0.55), 0.25)
  band('turquoise', [n1, t2, t3, t3], (x, y) => (Math.abs(rough(x, y) - 0.5) < 0.025 ? 0.05 : 0.6 + soft(x, y) * 0.3), 0.3)
  band('mother_of_pearl', [p4, b6, gr4, k3, white], (x, y) => 0.5 + Math.sin(soft(x, y * 2) * 22) * 0.5, 0.12)
  const scroll = (x, y) => {
    const u = fold(x, 32), v = fold(y, 32), d = Math.hypot(15.5 - u, 15.5 - v)
    return Math.sin(d * 1.25 + Math.atan2(15.5 - v, 15.5 - u) * 4) > 0.45 || Math.min(u, v) < 1
  }
  part('filigree_gold', [0.2, 1.4, { metal: 1, alpha: 'cutout' }], (x, y) => [tone.gold, 0.55, scroll(x, y) ? 1 : 0, { alpha: scroll(x, y) ? 1 : 0 }])
  part('silver_engraved', [0.2, 0.6, { metal: 1 }], (x, y) => [[g2, g4, g5, white], scroll(x, y) ? 0.3 : 0.7, scroll(x, y) ? 0 : 1])
  part('gold_hammered', [0.22, 0.8, { metal: 1 }], (x, y) => [tone.gold, 0.4 + (dents(x, y).d - 0.4) * 0.6, dents(x, y).d])
  part('coins_gold', [0.22, 2.5, { metal: 1 }], (x, y) => {
    for (const k of [0, 1, 2]) {
      const d = lattice(x, y, 16, 16, [0, 8, 4][k], [0, 8, 12][k])
      if (d < 7.4 - k * 0.2) return [tone.gold, d > 5.4 ? 0.7 : d < 2.5 ? 0.6 : 0.42, 1 - k * 0.3 + (d > 5.4 ? 0.1 : 0)]
    }
    return [tone.bronze, 0.1, 0]
  })
}
