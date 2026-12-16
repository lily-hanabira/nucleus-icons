// What ships and stations are made of: plating, machinery, lit windows, docks, corridors, screens, engines and their fire
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, p4, n1, n2, n3, n4, n5, k2 } from '../lib.mjs'
import { range, clamp, mod, random, dither } from '../pixels.mjs'
import { section, part, cells, cracks, field, tau } from '../texture-lib.mjs'
import { tone, fold, box, up, dome, lattice, center, hexes, soft, rough, fine, hair } from './common.mjs'

const [t1, t2, t3, t4] = ramps.teal, face = { fit: 'face' }, strip = { fit: 'strip' }
const pick = (ramp, v, x, y) => dither(ramp, clamp(v, 0, 1) * (ramp.length - 1), x, y)
const gauss = (d, w) => Math.exp(-((d / w) ** 2))

// A tile cut into plates, again and again, until none is wider than it should be. Gives the plate a pixel is on, how far it
// is from the edge, and its own number from 0 to 1
const plates = (seed, small = 9, large = 26) => {
  const rnd = random(seed), list = []
  const split = (x, y, w, h) => {
    const wide = w > h, long = wide ? w : h
    if (long < small * 2 || (long <= large && w * h < large * large && rnd() < 0.45)) return list.push({ x, y, w, h, id: rnd(), two: rnd() })
    const cut = Math.round((long * (0.3 + rnd() * 0.4)) / 4) * 4
    if (cut < small - 3 || long - cut < small - 3) return list.push({ x, y, w, h, id: rnd(), two: rnd() })
    if (wide) split(x, y, cut, h), split(x + cut, y, w - cut, h)
    else split(x, y, w, cut), split(x, y + cut, w, h - cut)
  }
  split(0, 0, 64, 64)
  const map = range(0, 4096).map(i => list.findIndex(p => i % 64 >= p.x && i % 64 < p.x + p.w && i >> 6 >= p.y && i >> 6 < p.y + p.h))
  return (x0, y0) => {
    const x = mod(x0, 64), y = mod(y0, 64), p = list[map[y * 64 + x]], u = x - p.x, v = y - p.y
    return { ...p, u, v, gap: Math.min(u, v, p.w - 1 - u, p.h - 1 - v) }
  }
}
// What sits on one plate: a hatch, louvres, a row of bolts, a lamp or nothing
const fitted = ({ id, two, u, v, w, h, gap }) => {
  if (gap < 2) return null
  const kind = Math.floor(two * 9)
  if (kind === 0 && w > 12 && h > 10 && u > 3 && u < w - 4 && v > 2 && v < h - 3) return v % 3 === 0 ? 'slot' : 'fin'
  if (kind === 1 && w > 13 && h > 13) return box(u, v, 4, 4, w - 5, h - 5) === 1 ? 'slot' : box(u, v, 4, 4, w - 5, h - 5) > 1 ? 'lid' : null
  if (kind < 5 && (u === 2 || u === w - 3) && (v === 2 || v === h - 3)) return 'bolt'
  return kind === 5 && id > 0.5 && u > 2 && u < Math.min(w - 2, 9) && v === 3 ? 'mark' : null
}

section('hull')
{
  // Streaks of soot and frost that run along the hull
  const drawn = field(21001, [3, 22], 3), worn = field(21003, 6, 4)
  const plating = (name, ramp, { seed = 21101, second, mark = a2, small, large, wear = 0.16, tone: t0 = 0.6, spread = 0.2, seam = 0.08, base = 0.45, metal = 0.6, depth = 1.6, chip, more } = {}) => {
    const at = plates(seed, small, large)
    part(`hull_${name}`, [base, depth, { metal }], (x, y) => {
      const p = at(x, y), what = fitted(p), own = second && p.id > 0.78 ? second : ramp, w = worn(x, y), chipped = chip && w + (p.gap < 2 ? 0.16 : 0) > chip, light = t0 + (p.id - 0.5) * spread + (drawn(x, y) - 0.5) * wear + (fine(x, y) - 0.5) * 0.12, high = 0.6 + p.two * 0.2
      if (p.gap === 0) return [ramp, seam, 0.15, { rough: 0.8 }]
      if (chipped) return [[ink, n1, g2, n2], 0.4 + w * 0.4, high - 0.12, { rough: 0.8, metal: 0.9 }]
      if (what === 'slot') return [ramp, seam + 0.05, 0.2]
      if (what === 'fin') return [own, light - 0.06, 0.85]
      if (what === 'lid') return [own, light - 0.08, high + 0.08]
      if (what === 'bolt') return [own, light + 0.12, high + 0.2, { metal: 1, rough: 0.3 }]
      if (what === 'mark') return [[mark], 0, high]
      return more?.(x, y, p, light, high) ?? [own, light, high]
    })
  }
  plating('white', [g2, g4, g5, g6, white], { second: [g2, g3, g4, g5], mark: r2, metal: 0.3, tone: 0.72 })
  plating('grey', [g1, g2, g3, g4, g5], { seed: 21203, second: [ink, g1, g2, g3], tone: 0.58 })
  plating('dark', [ink, ink, g1, g2, g3], { seed: 21307, second: [ink, g1, g1, g2], mark: r2, tone: 0.5 })
  plating('slate', [ink, g1, b1, g2, g3, g4], { seed: 21401, second: [g1, g2, g3, g4], mark: a3, small: 12, large: 34, tone: 0.55 })
  plating('gold', [n1, a1, a2, a3, a4, white], { seed: 21503, second: [n1, n2, n3, n4, n5], mark: ink, small: 14, large: 40, metal: 0.95, base: 0.25, tone: 0.5, wear: 0.24 })
  plating('jade', [ink, t1, g2, t2, g4], { seed: 21607, second: [ink, g1, g2, g3], mark: gr4, small: 12, tone: 0.48 })
  plating('rust', [ink, r1, n1, a1, n2, g3], { seed: 21701, second: [g1, g2, n2, g3], mark: a3, small: 7, large: 18, spread: 0.45, wear: 0.4, chip: 0.72, base: 0.7, tone: 0.5 })
  plating('red', [ink, r1, r1, r2, r3], { seed: 21803, second: [g1, g2, g3, g4], mark: white, tone: 0.62, metal: 0.4, chip: 0.8 })
  plating('blue', [ink, b1, b1, b2, b3], { seed: 21907, second: [g2, g3, g4, g5], mark: a3, tone: 0.62, metal: 0.4, chip: 0.82 })
  plating('yellow', [n1, a1, a2, a3, a4], { seed: 22003, second: [ink, g1, g2, g3], mark: ink, tone: 0.62, metal: 0.3, chip: 0.76 })
  plating('green', [ink, gr1, gr1, g2, gr2, g3], { seed: 22101, second: [ink, g1, g1, g2], mark: a3, tone: 0.5, metal: 0.35, chip: 0.8 })
  plating('violet', [ink, p1, p1, p2, p3], { seed: 22207, second: [ink, g1, g2, g3], mark: k2, tone: 0.5 })
  plating('stealth', [ink, ink, g1, g1, g2], { seed: 22303, small: 16, large: 44, spread: 0.12, base: 0.75, metal: 0.1, tone: 0.42, wear: 0.1 })

  const scorch = field(22401, 3, 4)
  plating('scorched', [ink, g1, g2, g3, g4], { seed: 22403, wear: 0.4, base: 0.75, metal: 0.5, more: (x, y, p, light, high) => {
    const s = clamp((scorch(x, y) - 0.5) * 4, 0, 1)
    return [s > 0.6 ? [ink, ink, n1, g1] : [ink, g1, g2, g3, g4], light - s * 0.45, high, { rough: 0.6 + s * 0.35 }]
  } })
  // Heavy slabs that lie over each other like scales, each with a bevel
  part('hull_armour', [0.5, 4, { metal: 0.7 }], (x, y) => {
    const row = Math.floor(y / 16), u = mod(x + (row % 2) * 16, 32), v = mod(y, 16), e = Math.min(u, 31 - u, v + 1), cut = u + v < 5 || 31 - u + v < 5, bolt = v === 4 && (u === 8 || u === 23)
    return cut || e === 0 ? [tone.black, 0.12, 0.05] : [[ink, g1, g2, g3, g4], 0.5 + (drawn(x, y) - 0.5) * 0.3 + (worn(x, y) - 0.5) * 0.2, bolt ? 1 : 0.45 + v / 34 + (e < 3 ? 0 : 0.12)]
  })
  part('hull_armour_reactive', [0.55, 5, { metal: 0.5 }], (x, y) => {
    const e = Math.min(fold(x, 16), fold(y, 11) * 1.2), bolt = lattice(x, y, 16, 64 / 6, 8, 5) < 1.5
    return e < 1 ? [tone.black, 0.1, 0] : [[ink, n1, g2, n2, g3], 0.5 + (worn(x, y) - 0.5) * 0.5, bolt ? 1 : 0.5 + up(e, 3) * 0.4]
  })
  // Blocks of silica that take the heat of coming home
  const tiles = (name, ramp, rim) => part(`hull_tiles_${name}`, [0.9, 1.4], (x, y) => {
    const row = Math.floor(y / 8), i = Math.floor(mod(x + (row % 2) * 4, 64) / 8), e = Math.min(mod(x + (row % 2) * 4, 8), mod(y, 8)), id = random(i * 31 + row * 97 + 5)()
    return e === 0 ? [rim, 0.2, 0] : [ramp, 0.45 + (id - 0.5) * 0.5 + (fine(x, y) - 0.5) * 0.25, 0.8 + id * 0.15]
  })
  tiles('black', [ink, ink, g1, g2], [ink, g1])
  tiles('white', [g4, g5, g6, white], [g2, g3])
  part('hull_hex', [0.4, 2.2, { metal: 0.7 }], (x, y) => {
    const c = hexes(x, y)
    return c.gap < 1.1 ? [tone.black, 0.15, 0] : [[ink, g1, g2, g3, g4], 0.4 + random(c.id * 13 + 1)() * 0.35 + (drawn(x, y) - 0.5) * 0.2, 0.4 + up(c.gap, 4) * 0.5]
  })
  part('hull_hex_lit', [0.4, 2.2, { metal: 0.7, glow: 1 }], (x, y) => {
    const c = hexes(x, y), on = random(c.id * 29 + 3)()
    return c.gap < 1.1 ? [[b2, b4], 0.5, 0, { glow: on > 0.5 ? b3 : b2, metal: 0 }] : [[ink, ink, g1, g2], 0.35 + on * 0.45, 0.4 + up(c.gap, 4) * 0.5]
  })
  part('hull_ribbed', [0.45, 4, { metal: 0.8 }], (x, y) => [[ink, g1, g2, g3, g4], 0.5 + (drawn(x, y) - 0.5) * 0.3, mod(y, 8) < 1 ? 0 : dome(mod(y, 8) - 4, 4.4)])
  part('hull_vents', [0.5, 5, { metal: 0.7 }], (x, y) => {
    const e = box(mod(x, 32), mod(y, 32), 4, 4, 27, 27), v = mod(y, 32) - 4
    return e > 1 ? [[ink, ink, g1, g2, g3], mod(v, 4) < 2 ? 0.1 : 0.6, mod(v, 4) < 2 ? 0 : 0.5 + mod(v, 4) * 0.08] : e === 1 ? [tone.iron, 0.8, 0.8] : [tone.steel, 0.5 + (drawn(x, y) - 0.5) * 0.3 - (fold(x, 32) === 0 || fold(y, 32) === 0 ? 0.35 : 0), 0.6]
  })
  // Machinery with no skin over it: boxes, tanks, pipes and cables heaped three deep
  const heap = (seed, count) => {
    const rnd = random(seed), high = new Float32Array(4096), id = new Float32Array(4096), kind = new Uint8Array(4096)
    for (const i of range(0, count)) {
      const k = i / count, q = rnd(), pipe = q < 0.34, tank = !pipe && q < 0.5, lies = rnd() < 0.5, w = pipe ? (lies ? 64 : 2 + Math.floor(rnd() * 3)) : 4 + Math.floor(rnd() * (16 - k * 9)), h = pipe ? (lies ? 2 + Math.floor(rnd() * 3) : 64) : 4 + Math.floor(rnd() * (14 - k * 8)), x0 = Math.floor(rnd() * 64), y0 = Math.floor(rnd() * 64), own = rnd()
      for (const y of range(0, h)) for (const x of range(0, w)) {
        const at = mod(y0 + y, 64) * 64 + mod(x0 + x, 64), across = lies ? (y + 0.5) / h : (x + 0.5) / w, bow = Math.sqrt(1 - (across * 2 - 1) ** 2), level = 0.12 + k * 0.6
        high[at] = pipe ? level * 0.8 + bow * 0.14 : tank ? level + bow * 0.2 : level + (Math.min(x, y, w - 1 - x, h - 1 - y) > 0 ? 0.1 : 0)
        id[at] = own
        kind[at] = pipe ? 1 : tank ? 2 : w > 7 && h > 7 && x > 1 && x < w - 2 && y > 1 && y < h - 2 && y % 2 === 0 && own > 0.6 ? 3 : 0
      }
    }
    return (x, y) => [high, id, kind].map(m => m[mod(y, 64) * 64 + mod(x, 64)])
  }
  const machinery = (name, ramp, { seed, lamps, more = {} }) => {
    const at = heap(seed, 78)
    part(`hull_${name}`, [0.5, 7, { metal: 0.8, ...more }], (x, y) => {
      const [h, id, kind] = at(x, y), lamp = lamps && kind === 0 && h > 0.5 && id > 0.86 && x % 3 === 0 && y % 3 === 0
      return lamp ? [[lamps[Math.floor(id * 97) % lamps.length]], 0, h, { glow: lamps[Math.floor(id * 97) % lamps.length], metal: 0 }] : [kind === 1 && id > 0.7 ? [ink, n1, a1, n3] : ramp, 0.12 + h * 0.6 + (id - 0.5) * 0.3 - (kind === 3 ? 0.3 : 0), kind === 3 ? h - 0.08 : h]
    })
  }
  machinery('greeble', [ink, g1, g2, g3, g4, g5], { seed: 22601 })
  machinery('greeble_dark', [ink, ink, g1, g2, g3], { seed: 22607, lamps: [a3, b4, r3], more: { glow: 1 } })
  machinery('trench', [ink, g1, g1, g2, g3, n3], { seed: 22703, lamps: [a3, a4, white], more: { glow: 1 } })
  // Decks and decks of windows, some dark. small ones make a ship look a kilometre long
  const windows = (name, ramp, lights, { w, h, i0, j0, rows = 1, odds = 0.6, seed }) => part(`hull_${name}`, [0.45, 1.8, { metal: 0.5, glow: 1.1 }], (x, y) => {
    const u = mod(x, w), v = mod(y, h), i = Math.floor(x / w), j = Math.floor(y / h), on = random(seed + i * 71 + j * 193)(), lit = u < i0 && v < j0 && j % rows === 0, seam = v === h - 1 || (x % 32 === 31 && v >= j0), frame = u <= i0 && v <= j0 && j % rows === 0
    if (lit) return on < odds ? [[lights[Math.floor(on * 50) % lights.length]], 0, 0.2, { rough: 0.1, metal: 0, glow: lights[Math.floor(on * 50) % lights.length] }] : [[ink], 0, 0.2, { rough: 0.1 }]
    return [ramp, (seam ? 0.1 : frame ? 0.3 : 0.6) + (drawn(x, y) - 0.5) * 0.3, seam ? 0.1 : 0.7]
  })
  windows('windows', [g1, g2, g3, g4, g5], [a4, a4, n5, b5], { w: 8, h: 16, i0: 5, j0: 4, seed: 22801 })
  windows('windows_blue', [ink, g1, g2, g3], [b4, b5, b6], { w: 8, h: 16, i0: 5, j0: 4, seed: 22807 })
  windows('decks', [ink, g1, g2, g3, g4], [a3, a4, n5, white, b5], { w: 4, h: 8, i0: 2, j0: 1, odds: 0.5, seed: 22901 })
  windows('decks_gold', [n1, a1, n2, a2, a3], [a4, white, n5], { w: 4, h: 8, i0: 2, j0: 2, odds: 0.55, seed: 22907 })
  windows('decks_dark', [ink, ink, g1, g1, g2], [a3, r3, a4, t4], { w: 4, h: 8, i0: 1, j0: 1, odds: 0.55, seed: 22951 })
  // Grown, not built
  const chitin = cells(23001, 4, 5, { jitter: 0.8 }), vein = cracks(23003, 4, 4, 0.1)
  part('hull_bio', [0.35, 5, { glow: 0.9, soft: 0.2 }], (x, y) => {
    const c = chitin(x, y), v = vein(x, y)
    return v > 0.5 ? [[t1, t2, t3], v, 0.1, { glow: v > 0.75 ? t3 : t1, rough: 0.2 }] : [[ink, p1, r1, n1, n3], 0.3 + (1 - c.d) * 0.45 + (hair(x, y) - 0.5) * 0.3, 0.3 + (1 - c.d) * 0.6]
  })
  const flow = field(23101, 3, 3)
  part('hull_liquid', [0.06, 1, { metal: 1 }], (x, y) => [[g1, g3, g5, white, g4, g2], 0.5 + Math.sin(flow(x, y) * 14) * 0.5, flow(x, y)])
  part('hull_ancient', [0.6, 3, { metal: 0.3, glow: 1 }], (x, y) => {
    const p = ancient(x, y), line = p.gap === 0, path = line && p.id > 0.35
    return path ? [[t2, t3, t4], 0.5, 0.1, { glow: p.two > 0.5 ? t3 : t2 }] : line ? [[ink, n1], 0.3, 0] : [[n1, n2, g3, n3, n4], 0.45 + (p.id - 0.5) * 0.4 + (worn(x, y) - 0.5) * 0.4, 0.7 + p.two * 0.3]
  })

  // To lay over any of them
  const lines = plates(23201, 8, 22)
  part('panel_lines', [0.6, 1.5, { alpha: 'blend' }], (x, y) => {
    const p = lines(x, y), what = fitted(p)
    return p.gap === 0 ? [[ink], 0, 0, { alpha: 0.75 }] : what === 'slot' || what === 'bolt' ? [[ink], 0, 0.1, { alpha: 0.6 }] : [p.id > 0.5 ? [white] : [ink], 0, 0.8, { alpha: Math.abs(p.id - 0.5) * 0.3 }]
  })
  part('decal_scorch', [0.95, 0.4, { ...face, alpha: 'blend' }], (x, y) => {
    const d = center(x, y) / 31, a = Math.atan2(y - 31.5, x - 31.5), ray = 0.7 + Math.abs(Math.sin(a * 4 + 1) * Math.cos(a * 7)) * 0.5
    return [d < 0.2 ? [g1, n1] : [ink], 0.5, 1 - up(0.3 - d, 0.3), { alpha: clamp((ray - d) * 1.5, 0, 0.95) * (d < 1 ? 1 : 0) }]
  })
  // A hole shot through the plating, still hot round the rim
  part('decal_breach', [0.8, 5, { ...face, alpha: 'blend', glow: 1.2 }], (x, y) => {
    const a = Math.atan2(y - 31.5, x - 31.5), d = center(x, y) / 30 - Math.sin(a * 3 + 1) * 0.07 - Math.sin(a * 7) * 0.06 - Math.sin(a * 11 + 2) * 0.05
    if (d < 0.5) return [[ink, ink, g1], (hair(x, y) - 0.4) * 1.5, 0]
    const hot = 1 - (d - 0.5) / 0.16
    return hot > 0 ? [[r2, a2, a4], hot, 0.5 + hot * 0.5, { glow: pick([r1, r2, a2, a4], hot, x, y) }] : [[ink, g1], 0.3, 0.6, { alpha: clamp(1.5 - d * 1.6, 0, 0.9) }]
  })
  part('decal_chevrons', [0.5, 0, { ...strip, alpha: 'cutout' }], (x, y) => [[a2, a3], 0.5 + (worn(x, y) - 0.5), 0.5, { alpha: mod(x + Math.abs(y - 31.5), 32) < 14 && y > 6 && y < 57 && worn(x, y) < 0.74 ? 1 : 0 }])
  const badge = (name, ramp, inside) => part(`insignia_${name}`, [0.5, 0.2, { ...face, alpha: 'cutout' }], (x, y) => {
    const u = (x - 31.5) / 30, v = (y - 31.5) / 30, k = inside(u, v, Math.hypot(u, v), Math.atan2(u, -v))
    return [k === 2 ? [white] : ramp, 0.6 - v * 0.25, 0.5, { alpha: k ? 1 : 0 }]
  })
  badge('star', [b1, b2, b3], (u, v, d, a) => {
    const k = Math.cos(Math.PI / 5) / Math.cos(mod(a + Math.PI / 5, (Math.PI * 2) / 5) - Math.PI / 5), inner = 0.62 * (0.42 + 0.58 * Math.abs(mod(a, (Math.PI * 2) / 5) / (Math.PI / 5) - 1) ** 1.3) * Math.min(1, k * 1.2)
    return d < inner ? 2 : d < 0.95 && (d < 0.82 || d > 0.87) ? 1 : d < 0.95 ? 2 : 0
  })
  badge('wing', [a1, a2, a3, a4], (u, v) => {
    const x = Math.abs(u), feather = v > -0.45 + x * 0.1 && v < 0.42 - x * 0.65 && (mod(v * 8 + x * 4, 1) > 0.22 || x < 0.2)
    return (x < 0.12 && Math.abs(v) < 0.7 - x * 3) || (feather && x < 0.98) ? 1 : 0
  })
  badge('fang', [r1, r2, r3], (u, v, d) => (d < 0.96 && d > 0.8) || (d < 0.72 && v > -0.4 && Math.abs(Math.abs(u) - 0.3) < 0.2 - v * 0.22) || (Math.abs(u) < 0.6 && v < -0.4 && v > -0.55) ? 1 : 0)
  badge('orbit', [t1, t2, t3, t4], (u, v, d) => {
    const ring = (c, s) => Math.abs(Math.hypot((u * c + v * s) / 0.92, (v * c - u * s) / 0.34) - 1) < 0.16
    return d < 0.24 || ring(0.87, 0.5) || ring(0.87, -0.5) ? 1 : 0
  })

  // Strips that run along an edge
  const run = (name, opts, at) => part(`trim_${name}`, [0.4, 3, { ...strip, metal: 0.7, ...opts }], at)
  run('hull', {}, (x, y) => (y < 4 || y > 59 ? [tone.steel, 0.75, 1] : y < 8 || y > 55 ? [tone.black, 0.2, 0] : [tone.steel, 0.5 + (drawn(x, y) - 0.5) * 0.3 - (mod(x, 32) === 0 ? 0.4 : 0), lattice(x, y, 16, 32, 8, 0) < 2 ? 1 : mod(x, 32) === 0 ? 0 : 0.6]))
  run('lights', { glow: 1.4 }, (x, y) => {
    const e = box(mod(x, 32), y, 5, 22, 26, 41)
    return e > 0 ? [[a4, white], up(e, 5), 0.2, { metal: 0, glow: e > 3 ? white : a4 }] : e > -3 ? [tone.black, 0.2, 0.2] : [tone.iron, 0.6 + (drawn(x, y) - 0.5) * 0.3, 0.8]
  })
  run('docking_lights', { glow: 1.3 }, (x, y) => {
    const i = Math.floor(x / 16), d = Math.hypot(mod(x, 16) - 7.5, y - 31.5), c = [r3, gr4, b4, a3][i]
    return d < 5 ? [[c, white], 1 - d / 5, 0.6 + dome(d, 5) * 0.4, { metal: 0, glow: d < 2 ? white : c }] : d < 7 ? [tone.black, 0.4, 0.5] : [tone.iron, 0.5 + (fine(x, y) - 0.5) * 0.3, 0.4]
  })
  for (const [name, ramp] of Object.entries({ blue: [b1, b3, b5, white], orange: [r1, a1, a3, a4], green: [gr1, gr3, gr4, white], red: [r1, r2, r3, r4], violet: [p1, p2, p3, p4] })) {
    run(`conduit_${name}`, { glow: 1.3 }, (x, y) => {
      const d = Math.abs(y - 31.5), clip = mod(x, 32) < 5, v = 1 - d / 13 + Math.sin(x * tau * 2) * 0.12
      return d > 22 ? [tone.iron, 0.6, 0.9] : clip ? [tone.steel, 0.5, 0.75 + dome(d, 23) * 0.3] : d < 14 ? [ramp, v, 0.3 + dome(d, 14) * 0.3, { metal: 0, rough: 0.1, glow: pick(ramp, v, x, y) }] : [tone.black, 0.25, 0.1]
    })
  }
  run('pipes', {}, (x, y) => {
    const j = Math.floor(y / 13), v = mod(y, 13) - 6, clamped = mod(x + j * 11, 32) < 4
    return [clamped ? tone.black : [tone.steel, [ink, n1, a1, n3], tone.iron, tone.steel, tone.rust][j] ?? tone.iron, 0.5, clamped ? 0.85 : dome(v, 6.6) * 0.8]
  })
}
function ancient(x, y) { return (ancient.at ??= plates(23151, 8, 20))(x, y) }

section('station')
{
  const drawn = field(24001, [4, 20], 3), dirt = field(24003, 4, 4)
  // White quilted blanket with handrails and bolts, as modules wear today
  part('module_quilted', [0.8, 2.5], (x, y) => {
    const e = Math.min(fold(x, 16), fold(y, 16)), rail = mod(y, 32) === 15 && x % 64 > 8 && x % 64 < 40
    return rail ? [[a1, a2, a3], 0.6, 1] : [[g4, g5, g6, white], 0.55 + (rough(x, y) - 0.5) * 0.4 - (e < 1 ? 0.35 : 0), e < 1 ? 0 : 0.35 + up(e, 5) * 0.3 + rough(x, y) * 0.2]
  })
  part('module_hull', [0.4, 2, { metal: 0.6 }], (x, y) => {
    const band = mod(y, 32) < 6, e = Math.min(fold(x, 32), fold(y, 32))
    return band ? [tone.iron, 0.55 + (mod(x, 8) === 3 && mod(y, 32) === 3 ? 0.4 : 0), mod(x, 8) === 3 && mod(y, 32) === 3 ? 1 : 0.85] : [[g3, g4, g5, g6], 0.6 + (drawn(x, y) - 0.5) * 0.35 - (e === 0 ? 0.4 : 0), e === 0 ? 0.2 : 0.6]
  })
  part('radiator_panel', [0.35, 2, { metal: 0.4 }], (x, y) => (mod(y, 32) < 2 || mod(x, 64) < 2 ? [tone.iron, 0.6, 1] : [[g4, g5, g6, white], 0.6 + (drawn(y, x) - 0.5) * 0.2, mod(y, 4) === 0 ? 0 : 0.5]))
  part('radiator_hot', [0.5, 2, { glow: 1 }], (x, y) => {
    const v = 1 - Math.abs(mod(y, 16) - 7.5) / 8, pipe = v > 0.6
    return mod(x, 32) < 2 ? [tone.black, 0.4, 1] : [[r1, r2, a1, a3], v, pipe ? 0.7 : 0.4, { glow: pick([ink, r1, r2, a1, a3], v * 0.95 + (soft(x, y) - 0.5) * 0.3, x, y) }]
  })
  const solar = (name, ramp, line) => part(`solar_array_${name}`, [0.12, 0.5, { metal: 0.5 }], (x, y) => {
    const e = Math.min(mod(x, 16), mod(y, 16)), id = random(Math.floor(x / 16) * 17 + Math.floor(y / 16) * 41 + 3)()
    return e === 0 ? [[line], 0, 1] : mod(x, 4) === 0 ? [[ramp[2], line], 0.35, 0.5] : [ramp, 0.3 + id * 0.3 + (mod(x, 16) + mod(y, 16)) / 60, 0.4]
  })
  solar('blue', [ink, b1, b1, b2, b3], g4)
  solar('gold', [n1, a1, a2, a3], n5)
  solar('violet', [ink, ink, p1, p2], g3)

  const around = (x, y) => ({ d: center(x, y), a: Math.atan2(y - 31.5, x - 31.5) })
  part('docking_port', [0.4, 6, { ...face, metal: 0.8, glow: 1.2 }], (x, y) => {
    const { d, a } = around(x, y), turn = mod((a / Math.PI) * 6, 1)
    if (d > 30.5) return [tone.steel, 0.55 + (drawn(x, y) - 0.5) * 0.3, 0.45]
    if (d > 25) return [tone.iron, 0.6, turn < 0.16 ? 1 : 0.8]
    if (d > 22) return mod((a / Math.PI) * 4, 1) < 0.3 ? [[a3, white], 0.4, 0.5, { metal: 0, glow: a4 }] : [tone.black, 0.3, 0.4]
    if (d > 19) return [tone.chrome, 0.5, 0.7]
    const iris = mod(a + d * 0.06, Math.PI / 3)
    return iris < 0.07 || d < 2 ? [tone.black, 0, 0] : [tone.iron, 0.45 + iris * 0.3, 0.1 + iris * 0.12]
  })
  part('hangar_door', [0.5, 5, { ...face, metal: 0.6 }], (x, y) => {
    const e = Math.min(x, 63 - x, y, 63 - y), seam = Math.abs(x - 31.5) < 1, warn = y > 55 && e > 2
    if (e < 3) return [tone.iron, 0.6, 1]
    if (warn) return [mod(x + y, 12) < 6 ? [a2, a3] : [ink, g1], 0.6, 0.7]
    return seam ? [tone.black, 0, 0] : [[g1, g2, g3, g4, g5], 0.5 + (dirt(x, y) - 0.5) * 0.4, mod(y, 9) < 2 ? 0.15 : 0.6 + mod(y, 9) * 0.02]
  })
  const way = (name, ramp, lamp) => part(`airlock_${name}`, [0.4, 5, { ...face, metal: 0.6, glow: 1.2 }], (x, y) => {
    const e = Math.min(x, 63 - x, y), pane = box(x, y, 23, 13, 40, 25), split = Math.abs(x - 31.5 - clamp((y - 40) * 0.8, 0, 9) + 4.5) < 1, led = y > 1 && y < 5 && x > 24 && x < 39
    if (led) return [[lamp, white], 0.4, 0.8, { metal: 0, glow: lamp }]
    if (e < 6) return [tone.iron, 0.55 + (e === 5 ? -0.4 : 0), e === 5 ? 0.2 : 1]
    if (pane > 2) return [[b1, b2, b4], 0.3 + (x - y + 10) / 50, 0.2, { metal: 0, rough: 0.06, glow: pick([b1, b2, b3], (x - y + 10) / 40, x, y) }]
    if (pane > 0) return [tone.black, 0.5, 0.9]
    if (split) return [tone.black, 0, 0]
    if (y > 52 && y < 59) return [mod(x - y, 12) < 6 ? [a2, a3] : [ink, g1], 0.6, 0.55]
    return [ramp, 0.55 + (drawn(x, y) - 0.5) * 0.25, mod(y, 22) === 8 ? 0.2 : box(x, y, 10, 31, 22, 47) > 0 ? 0.75 : 0.55]
  })
  way('green', tone.pale, gr4)
  way('red', tone.stone, r3)
  part('blast_door', [0.5, 6, { ...face, metal: 0.7 }], (x, y) => {
    const teeth = 31.5 + (mod(y, 16) < 8 ? 5 : -5), e = Math.min(x, 63 - x, y, 63 - y)
    if (Math.abs(x - teeth) < 1 || ((y % 8 === 0) && Math.abs(x - 31.5) < 5.5)) return [tone.black, 0, 0]
    return e < 4 ? [tone.iron, 0.6, 1] : [[ink, g1, n1, g2, g3], 0.5 + (dirt(x, y) - 0.5) * 0.4, lattice(x, y, 64, 16, 10, 8) < 2 || lattice(x, y, 64, 16, 53, 8) < 2 ? 1 : 0.55]
  })
  // The inside: walls with a kick plate and a handrail, floors one can hear, and light along the edges
  const wall = (name, ramp, dado, lamp) => part(name, [0.55, 2.5, { glow: 1.2 }], (x, y) => {
    if (y < 4) return [[lamp, white], 0.6, 0.2, { glow: y === 1 || y === 2 ? white : lamp }]
    if (y < 7) return [tone.black, 0.2, 0.3]
    if (y > 57) return [tone.black, 0.5, 0.9]
    if (y > 37 && y < 42) return [dado, 0.6, 0.95]
    const e = Math.min(fold(x, 32), Math.abs(y - 48), y - 6), vent = box(mod(x, 32), y, 6, 50, 25, 55)
    return vent > 0 ? [tone.black, mod(x, 3) ? 0.1 : 0.6, 0.2] : [y > 41 ? dado : ramp, 0.6 + (drawn(x, y) - 0.5) * 0.2 - (e === 0 ? 0.4 : 0), e === 0 ? 0.1 : 0.6]
  })
  wall('corridor_white', tone.pale, tone.stone, b5)
  wall('corridor_dark', tone.iron, tone.black, r3)
  wall('corridor_amber', tone.sand, tone.mud, a4)
  part('wall_machinery', [0.5, 6, { metal: 0.6, glow: 1 }], (x, y) => {
    const bay = mod(x, 32), j = Math.floor(y / 16), pipe = bay > 23 && bay < 31
    if (pipe) return [bay < 27 ? [ink, n1, a1, n3] : tone.steel, 0.55, 0.3 + dome(bay < 27 ? bay - 25 : bay - 29, 2.2) * 0.5]
    const e = box(bay, mod(y, 16), 1, 1, 21, 14), id = random(j * 13 + Math.floor(x / 32) * 7 + 1)(), led = mod(y, 16) === 4 && bay > 3 && bay < 11 && bay % 2
    return e < 1 ? [tone.black, 0.1, 0] : led ? [[id > 0.5 ? gr4 : a3], 0, 0.7, { glow: id > 0.5 ? gr4 : a3 }] : id > 0.6 && e > 3 ? [tone.black, mod(y, 2) ? 0.2 : 0.6, mod(y, 2) ? 0.3 : 0.6] : [tone.iron, 0.55 + (drawn(x, y) - 0.5) * 0.3, 0.5 + id * 0.3]
  })
  part('wall_padded', [0.75, 4], (x, y) => {
    const e = Math.min(fold(x, 32), fold(y, 32)), button = lattice(x, y, 32, 32, 15.5, 15.5) < 1.5
    return [tone.cream, e < 1 ? 0.1 : 0.6 + (fine(x, y) - 0.5) * 0.12, e < 1 ? 0 : button ? 0.35 : Math.sqrt(up(e, 15)) * 0.9]
  })
  part('deck_plate', [0.45, 2, { metal: 0.7 }], (x, y) => {
    const e = Math.min(fold(x, 32), fold(y, 32)), u = mod(x, 8) - 3.5, v = mod(y, 8) - 3.5, lug = (Math.floor(x / 8) + Math.floor(y / 8)) % 2 ? Math.abs(u - v) < 1.2 && Math.abs(u + v) < 5 : Math.abs(u + v) < 1.2 && Math.abs(u - v) < 5
    return [tone.iron, e === 0 ? 0.05 : 0.5 + (dirt(x, y) - 0.5) * 0.35, e === 0 ? 0 : lug ? 0.9 : 0.5]
  })
  part('deck_grating', [0.5, 6, { metal: 0.8 }], (x, y) => {
    const bar = mod(x, 4) < 1, beam = mod(y, 16) < 2, e = Math.min(fold(x, 64), fold(y, 64)) < 2
    return bar || beam || e ? [tone.steel, 0.55, e ? 1 : 0.8] : [[ink, ink, g1, n1], soft(x, y) * 0.6, 0.05]
  })
  part('deck_hex', [0.35, 1.5], (x, y) => {
    const c = hexes(x, y)
    return c.gap < 0.9 ? [tone.black, 0.1, 0] : [[g1, g2, g2, g3], 0.5 + (random(c.id * 7 + 2)() - 0.5) * 0.4 + (fine(x, y) - 0.5) * 0.2, 0.8]
  })
  part('deck_lit', [0.25, 1.5, { glow: 1 }], (x, y) => {
    const e = Math.min(fold(x, 32), fold(y, 32))
    return e < 2 ? [[b3, b5, white], 0.5, 0.2, { glow: e === 0 ? b5 : b3 }] : e < 3 ? [tone.black, 0, 0.5] : [[ink, g1, g1, g2], 0.45 + (fine(x, y) - 0.5) * 0.3, 0.7]
  })
  part('ceiling_ship', [0.6, 4, { glow: 1.2 }], (x, y) => {
    const u = mod(x, 64), lamp = box(u, mod(y, 32), 24, 4, 39, 27), duct = u > 48 && u < 60
    return lamp > 0 ? [[b6, white], up(lamp, 3), 0.1, { glow: lamp > 1 ? white : b5 }] : duct ? [tone.steel, 0.5 - (mod(y, 16) === 0 ? 0.4 : 0), 0.6 + dome(u - 54, 6.5) * 0.4] : [tone.iron, 0.45 + (drawn(y, x) - 0.5) * 0.3, fold(y, 32) === 0 || u === 20 ? 0 : 0.4]
  })
  const crate = (name, ramp, stripe) => part(`cargo_${name}`, [0.6, 4, { ...face, metal: 0.3 }], (x, y) => {
    const e = Math.min(x, 63 - x, y, 63 - y), corner = Math.min(x, 63 - x) < 11 && Math.min(y, 63 - y) < 11, label = box(x, y, 14, 38, 34, 47)
    if (e < 5 || corner) return [tone.iron, 0.6, e === 4 ? 0.4 : 1]
    if (label > 0) return [stripe, label > 1 && mod(x * 7 + (y >> 2) * 3, 5) < 2 && y % 4 ? 0.1 : 0.9, 0.5]
    return [ramp, 0.55 + (dirt(x, y) - 0.5) * 0.4, Math.abs(y - 31.5) < 2 ? 0.1 : mod(x, 10) < 3 && label < -2 ? 0.75 : 0.45]
  })
  crate('orange', [r1, a1, a2, a3], [ink, white])
  crate('teal', [t1, t1, t2, t3], [ink, a4])
  crate('grey', [g1, g2, g3, g4], [ink, a3])
  part('reactor_core', [0.2, 3, { glow: 1.6 }], (x, y) => {
    const ring = mod(y, 16) < 4, v = 0.55 + Math.sin(y * tau * 4) * 0.2 + (rough(x, y) - 0.5) * 0.9
    return ring ? [tone.chrome, 0.5, 1, { metal: 1 }] : [[b2, b4, b6, white], v, 0.3, { glow: pick([b2, b4, b5, white], v, x, y) }]
  })
  part('coolant_tank', [0.25, 1.5, { metal: 0.7, glow: 0.8 }], (x, y) => {
    const gauge = box(mod(x, 64), y, 28, 10, 35, 53), full = y > 24 + Math.sin(x) * 0.5
    return gauge > 1 ? [full ? [t2, t3, t4] : [ink, t1], 0.5, 0.3, { metal: 0, rough: 0.05, glow: full ? t3 : undefined }] : gauge > 0 ? [tone.black, 0.4, 0.7] : [tone.pale, 0.55 + (drawn(y, x) - 0.5) * 0.2, y < 4 || y > 59 ? 1 : 0.6]
  })
  // Green things in trays under pink light
  const leaf = cells(24301, 9, 5, { jitter: 0.8 })
  part('hydroponics', [0.8, 5, { glow: 0.9 }], (x, y) => {
    const v = mod(y, 32), c = leaf(x, y)
    return v < 3 ? [[p3, k2, white], 0.5, 0.9, { glow: k2 }] : v > 26 ? [tone.pale, 0.5, 0.8] : c.d < 0.2 + v * 0.02 ? [[gr1, gr2, gr3, gr4], 0.3 + c.id * 0.5 - c.v * 0.5, 0.4 + (1 - c.d) * 0.4] : [[ink, p1, n1], 0.4, 0.05]
  })
  part('bunks', [0.7, 5, { ...face, glow: 0.9 }], (x, y) => {
    const u = x, v = mod(y, 32), e = box(u, v, 4, 3, 59, 27)
    if (e < 1) return [tone.stone, 0.55, e > -1 ? 1 : 0.8]
    if (v < 6 && u > 46) return [[a4, white], 0.6, 0.3, { glow: a4 }]
    if (v > 19) return [u < 18 ? tone.pale : [b1, b2, g3], 0.5 + (soft(x * 2, y) - 0.5) * 0.4, 0.45]
    return [tone.black, v / 30, 0.05]
  })

  // Screens to fly by
  const screen = (name, at) => part(`screen_${name}`, [0.15, 0.5, { ...face, glow: 1.2, vary: 0 }], (x, y) => {
    const c = Math.min(x, 63 - x, y, 63 - y) < 2 ? g1 : at(x, y) ?? ink
    return [[c], 0, 0.5, c === ink || c === g1 ? {} : { glow: c }]
  })
  const spots = range(0, 34).map(i => [random(i * 3 + 1)() * 58 + 3, random(i * 7 + 5)() * 58 + 3, random(i * 11 + 9)()])
  screen('starmap', (x, y) => {
    const s = spots.find(([a, b, k]) => Math.hypot(x - a, y - b) < (k > 0.75 ? 1.6 : 0.8)), hop = spots.slice(0, 9).some(([a, b], i, l) => {
      if (!i) return false
      const [c, d] = l[i - 1], len = Math.hypot(a - c, b - d), t = clamp(((x - c) * (a - c) + (y - d) * (b - d)) / len ** 2, 0, 1)
      return Math.hypot(x - c - t * (a - c), y - d - t * (b - d)) < 0.5
    })
    return s ? (s[2] > 0.75 ? white : s[2] > 0.4 ? b5 : a3) : hop ? a2 : x % 16 === 0 || y % 16 === 0 ? b1 : undefined
  })
  screen('targeting', (x, y) => {
    const u = x - 32, v = y - 32, d = Math.hypot(u, v), corner = Math.max(Math.abs(u), Math.abs(v)), lock = corner === 13 && Math.min(Math.abs(u), Math.abs(v)) > 7, craft = Math.abs(u) < 8 - Math.abs(v + 1) && v > -8 && v < 5
    return lock ? r3 : craft ? (Math.abs(u) === 7 - Math.abs(v + 1) ? a4 : a1) : Math.abs(d - 25) < 0.6 ? gr2 : (u === 0 || v === 0) && d > 18 && d < 28 ? gr3 : y > 54 && x < 5 + random(y)() * 40 && y % 3 ? gr2 : undefined
  })
  screen('ship_status', (x, y) => {
    const u = Math.abs(x - 22), body = u < 5 + (y > 34 && y < 46 ? (y - 34) * 0.9 : 0) && y > 8 && y < 54, rim = body && !(u + 1 < 5 + (y > 34 && y < 46 ? (y - 34) * 0.9 : 0) && y > 9 && y < 53), bar = x > 42 && x < 58 && mod(y, 8) < 4 && y > 8 && y < 54, full = (x - 42) / 16 < [0.9, 0.7, 1, 0.25, 0.8, 0.6, 0.95][y >> 3]
    return rim ? t4 : body ? (Math.hypot(x - 24, y - 24) < 4 ? r3 : (x + y) % 2 ? t1 : undefined) : bar ? (full ? (y >> 3 === 3 ? r3 : t3) : t1) : undefined
  })
  screen('scanner', (x, y) => {
    const u = x - 32, v = y - 40, d = Math.hypot(u / 28, v / 17), a = Math.atan2(v * 1.65, u), blip = [[20, 34], [40, 30], [45, 46], [28, 48]].some(([a1, b], i) => (x === a1 && y >= b - 5 - i * 2 && y <= b) || Math.hypot(x - a1, y - (b - 5 - i * 2)) < 1.5)
    return blip ? a4 : d < 1 && (Math.abs(d - 0.97) < 0.03 || Math.abs(d - 0.6) < 0.03 || Math.abs(d - 0.28) < 0.04) ? b3 : d < 1 && mod(a, Math.PI / 4) < 0.05 ? b2 : d < 1 && mod(a - 1, Math.PI * 2) < 0.6 && (x + y) % 2 ? b2 : y < 10 && y > 4 && x > 4 && x % 4 && x < 40 ? b4 : undefined
  })
  part('console_ship', [0.45, 2, { ...face, glow: 1.1 }], (x, y) => {
    const i = Math.floor(x / 8), j = Math.floor(y / 8), q = random(i * 19 + j * 83 + 11)(), e = box(mod(x, 8), mod(y, 8), 1, 1, 6, 6), wide = y < 24 && x > 8 && x < 55, c = [b4, a3, gr3, r3, b5][Math.floor(q * 29) % 5]
    if (wide) return box(x, y, 10, 2, 53, 21) < 1 ? [tone.black, 0.6, 0.9] : [[ink, b1, b3], Math.abs(y - 12 - Math.sin(x * 0.4) * 5 * Math.cos(x * 0.13)) < 1 ? 1 : 0.2, 0.2, { rough: 0.1, glow: Math.abs(y - 12 - Math.sin(x * 0.4) * 5 * Math.cos(x * 0.13)) < 1 ? b5 : b1 }]
    return e > 0 && q > 0.25 ? [q > 0.6 ? [c, white] : tone.stone, 0.3, 0.9, q > 0.6 ? { glow: c } : {}] : [tone.black, 0.6, 0.4]
  })
  part('dish_mesh', [0.4, 1.5, { metal: 0.7 }], (x, y) => [[g3, g4, g5, g6, white], 0.6 + (drawn(x, y) - 0.5) * 0.15 - (mod(x, 16) === 0 || mod(y, 16) === 0 ? 0.3 : 0), mod(x, 16) === 0 || mod(y, 16) === 0 ? 0 : 0.6])
  part('canopy_glass', [0.05, 1, { alpha: 'blend', metal: 0.2 }], (x, y) => [[b1, b2, b4, b6], 0.35 + soft(x, y) * 0.35, 0.5, { alpha: 0.5 + (soft(y, x) - 0.5) * 0.3 }])
  part('canopy_gold', [0.05, 1, { alpha: 'blend', metal: 0.8 }], (x, y) => [[n1, a1, a2, a4], 0.35 + soft(x, y) * 0.5, 0.5, { alpha: 0.85 }])
  part('canopy_dark', [0.06, 1, { metal: 0.5 }], (x, y) => [[ink, ink, b1, g2], 0.3 + soft(x, y) * 0.5, 0.5])
}

section('drive')
// What pushes them along, what they shoot, and what they hide behind
{
  const FIRES = { blue: [b1, b2, b4, b6, white], orange: [r1, a1, a2, a4, white], violet: [p1, p2, p3, p4, white], green: [gr1, gr2, gr3, gr4, white], red: [r1, r2, r3, r4, white] }
  // The bell of an engine, straw and blue where the heat has been
  part('engine_bell', [0.35, 3, { ...strip, metal: 0.9 }], (x, y) => [y < 14 ? [n1, a1, n3] : y < 26 ? [p1, g2, p3] : y < 40 ? [b1, g3, b4] : tone.steel, 0.5 + (rough(x, y) - 0.5) * 0.25, mod(x, 8) < 2 ? 0.2 : 0.5 + dome(mod(x, 8) - 4.5, 3.6) * 0.4 + (y < 4 ? 0.3 : 0)])
  part('engine_grille', [0.5, 6, { ...face, metal: 0.8, glow: 1.2 }], (x, y) => {
    const d = center(x, y), a = Math.atan2(y - 31.5, x - 31.5)
    if (d > 30) return [tone.iron, 0.6, 1]
    const blade = mod(a * 18 / (Math.PI * 2) + d * 0.03, 1)
    return d < 8 ? [tone.steel, 0.6, 0.5 + dome(d, 8.5) * 0.5] : blade < 0.4 ? [[r1, a1, a3], 1 - d / 34, 0, { metal: 0, glow: pick([r1, a1, a3, a4], 1.2 - d / 30, x, y) }] : [tone.black, 0.6, 0.4 + blade * 0.3]
  })
  for (const [name, ramp] of Object.entries(FIRES)) {
    part(`engine_${name}`, [0.4, 3, { ...face, glow: 1.6 }], (x, y) => {
      const d = center(x, y) / 31.5, v = 1.15 - d * 0.95 + (Math.sin(d * 30) * 0.05) + (fine(x, y) - 0.5) * 0.12
      return d > 0.97 ? [tone.black, 0.4, 1] : [ramp, v, 0.3, { glow: pick(ramp, v, x, y) }]
    })
    // Wraps round a cone that opens away from the engine, hot at the bottom
    part(`plume_${name}`, [1, 0, { ...face, alpha: 'blend', glow: 1.5, vary: 0, unlit: true }], (x, y) => {
      const v = (y + 0.5) / 64, flow = fine(x, y * 0.4) - 0.5, ring = Math.max(0, Math.sin(v * 24)) * 0.14 * v, k = v ** 1.5 + ring + flow * 0.22 * (1 - v)
      return [ramp, k * 1.05, 0.5, { alpha: clamp(v ** 1.35 * 0.85 + flow * 0.3 * v, 0, 1), glow: pick(ramp, k * 1.05, x, y) }]
    })
    part(`beam_${name}`, [1, 0, { ...strip, alpha: 'blend', glow: 1.8, vary: 0, unlit: true }], (x, y) => {
      const v = gauss(y - 31.5, 13 + Math.sin(x * tau * 3) * 2 + (fine(x, 7) - 0.5) * 6)
      return [ramp, v * 1.1, 0.5, { alpha: clamp(v * 1.3, 0, 1), glow: pick(ramp, v * 1.1, x, y) }]
    })
    part(`shield_${name}`, [0.1, 0.5, { alpha: 'blend', glow: 1, rim: 1.6, vary: 0 }], (x, y) => {
      const c = hexes(x, y), line = c.gap < 1.2, id = random(c.id * 17 + 1)()
      return [ramp, line ? 0.85 : 0.3 + id * 0.3, 0.5, { alpha: line ? 1 : 0.35 + id * 0.25, glow: ramp[line ? 3 : 1] }]
    })
  }
  // Space pulled into a funnel
  part('warp_tunnel', [1, 0, { glow: 1.4, unlit: true }], (x, y) => {
    const s = field1(x), v = s + Math.sin((x + y * 1) * tau * 2) * 0.12 + (hairy(y, x) - 0.5) * 0.9
    return [[ink, b1, b2, b4, white], v, 0.5, { glow: pick([ink, b1, b2, b4, white], v, x, y) }]
  })
  part('jump_portal', [0.2, 1, { ...face, glow: 1.5, alpha: 'blend' }], (x, y) => {
    const d = center(x, y) / 31.5, a = Math.atan2(y - 31.5, x - 31.5), arm = Math.sin(a * 3 + d * 11) * 0.5 + 0.5, v = gauss(d, 0.24) + arm * 0.5 * (1 - d) + gauss(d - 0.92, 0.07) * 0.8 + (rough(x, y) - 0.5) * 0.3
    return [[b1, p2, b3, t4, white], v, 0.5, { alpha: d > 1 ? 0 : clamp(0.55 + v * 0.6, 0, 1), glow: pick([b1, p1, p2, b3, t4, white], v, x, y) }]
  })
  part('plasma', [0.2, 0.5, { glow: 1.5 }], (x, y) => {
    const v = bolts(x, y)
    return [[p1, p2, k2, white], v, 0.5, { glow: pick([p1, p1, p2, k2, white], v, x, y) }]
  })
  const blast = (name, ramp, dark) => part(`blast_${name}`, [1, 0, { ...face, alpha: 'blend', glow: 1.6, vary: 0 }], (x, y) => {
    const d = center(x, y) / 31.5, a = Math.atan2(y - 31.5, x - 31.5), puff = (soft(x, y) - 0.5) * 0.9 + (rough(x, y) - 0.5) * 0.5 + Math.sin(a * 5) * 0.06, v = 1.15 - d * 1.25 + puff
    return [v < 0.22 ? dark : ramp, v, 0.5, { alpha: clamp((0.95 - d + puff * 0.5) * 3, 0, 1), glow: v < 0.22 ? undefined : pick(ramp, v, x, y) }]
  })
  blast('fire', [r1, r2, a2, a4, white], [ink, n1, g2])
  blast('plasma', [p1, b2, b4, b6, white], [ink, p1, b1])
  part('flare', [1, 0, { ...face, alpha: 'blend', glow: 1.8, vary: 0, unlit: true }], (x, y) => {
    const u = Math.abs(x - 31.5) / 31.5, v = Math.abs(y - 31.5) / 31.5, l = gauss(Math.hypot(u, v), 0.2) + gauss(v, 0.035) * (1 - u) ** 1.5 + gauss(u, 0.03) * (1 - v) ** 2 * 0.7
    return [[b2, b4, b6, white], l, 0.5, { alpha: clamp(l * 1.2, 0, 1), glow: pick([b2, b4, b6, white], l, x, y) }]
  })
  part('missile_body', [0.4, 1.5, { ...strip, metal: 0.4 }], (x, y) => (y > 50 && y < 56 ? [[r1, r2, r3], 0.6, 0.6] : y > 10 && y < 13 ? [tone.black, 0.2, 0.3] : mod(x, 32) === 0 ? [tone.stone, 0.1, 0.1] : [tone.pale, 0.6 + (rough(x, y) - 0.5) * 0.2, 0.6]))
}
function hairy(x, y) { return (hairy.at ??= field(25101, [3, 30], 2))(x, y) }
function field1(x) { return (field1.at ??= field(25103, 12, 3))(x, 3) * 0.6 }
function bolts(x, y) {
  const c = (bolts.at ??= cracks(25201, 3, 3, 0.16))(x, y)
  return c * 0.9 + (soft(x, y) - 0.3) * 0.4
}
