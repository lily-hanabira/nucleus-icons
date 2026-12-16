// Painting parts shared by the scenes. A layer holds a material and a light value per pixel, and each phase
// turns those into palette colours through its own ramps, so the drawing stays put while the light changes.
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, p4, n1, n2, n3, n4, n5, k1, k2, k3 } from './lib.mjs'
import { range, mod, clamp, mix, random, bayer, dither, noise } from './pixels.mjs'
import { atlas } from '../scripts/lib/palette.js'

const [t1, t2, t3, t4] = ramps.teal
export const SIZE = 512
export const PHASES = ['dawn', 'day', 'dusk', 'night']
// Hours at which each phase is fully reached and starts to leave
export const CLOCK = [[4.5, 'night'], [6.25, 'dawn'], [7, 'dawn'], [9, 'day'], [16.5, 'day'], [18.5, 'dusk'], [19.25, 'dusk'], [21, 'night']]
export const NIGHT = [[4.5, 1], [6, 0], [18.75, 0], [20.5, 1]]
export const LAMPS = [[5, 1], [6.25, 0], [18, 0], [19.5, 1]]

// Ramps from shade to light for every material, in the order of PHASES
const LIGHT = {
  sky: [[b4, p3, p4, k3, n5, a4], [b3, b4, b5, b6, white], [p1, p2, k1, r3, r4, a4], [ink, ink, b1, b1, b2]],
  cloud: [[p3, k3, n5, white], [b5, b6, white, white], [p2, k1, r4, a4], [ink, b1, g2, g3]],
  mountain: [[p2, p3, p4, k3, n5], [b2, b3, b4, b5, b6], [p1, p1, p2, k1, r4], [ink, ink, b1, b1, g2]],
  snow: [[p3, p4, k3, white], [b4, b5, b6, white], [p2, k1, r4, n5], [b1, g2, g3, g4]],
  ridge: [[p2, p3, t3, t4], [t1, t2, t2, t3], [ink, p1, p2, k1], [ink, ink, b1, t1]],
  grass: [[t1, gr2, gr3, gr4, n5], [gr1, gr2, gr3, gr4, gr4], [ink, gr1, gr2, gr2, n3], [ink, ink, t1, t1, t2]],
  leaf: [[ink, t1, gr2, gr3, gr4], [ink, gr1, gr2, gr3, gr4], [ink, ink, gr1, gr2, n3], [ink, ink, ink, t1, t1]],
  water: [[p2, p3, p4, k3, a4], [b1, b2, b3, b4, b5], [p1, p2, k1, r4, a4], [ink, ink, b1, b2, b3]],
  foam: [[p4, k3, white], [b5, b6, white], [k1, r4, a4], [b2, g3, g4]],
  stone: [[ink, g1, g2, g3, k3, n5], [ink, g2, g3, g4, g5, white], [ink, g1, g1, g2, r4, a4], [ink, ink, g1, g1, g2, g3]],
  rock: [[ink, g1, n1, n2, n3, n4], [ink, n1, n2, n3, n4, n5], [ink, ink, n1, a1, n2, a2], [ink, ink, ink, g1, g1, g2]],
  sand: [[n2, n3, n4, n5, white], [n2, n3, n4, n5, white], [n1, n2, n3, r4, a4], [ink, g1, g1, g2, g3]],
  path: [[n2, n3, n4, n5], [n2, n3, n4, n5], [n1, n2, n3, a3], [ink, g1, g1, g2]],
  red: [[r1, r2, r3, r4], [r1, r2, r3, r4], [ink, r1, r2, r3], [ink, ink, r1, r1]],
  blue: [[b1, b2, b3, b4], [b1, b2, b3, b4], [ink, b1, b2, p2], [ink, ink, b1, b2]],
  gold: [[a1, a2, a3, a4, white], [a1, a2, a3, a4, white], [a1, a2, a3, a4, n5], [n1, a1, a2, a3, a4]],
  wood: [[ink, n1, n2, n3], [ink, n1, n2, n3], [ink, ink, n1, n2], [ink, ink, ink, g1]],
  petal: [[k1, k2, k3, n5], [k1, k2, k3, white], [p1, k1, k2, r4], [p1, p1, p2, p3]],
  bloom: [[p2, k1, k2, k3, white], [k1, k1, k2, k3, white], [p1, p2, k1, k2, r4], [ink, p1, p1, p2, p3]],
  glint: [[k3, a4, white], [b5, b6, white], [r4, a3, a4], [b2, b3, b5]],
  sail: [[p4, n5, white], [b6, white, white], [k1, r4, a4], [g1, g2, g3]],
}

export const paint = (w = SIZE, h = SIZE) => {
  const mat = Array(w * h).fill(null), val = new Float32Array(w * h)
  const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h
  const set = (x, y, m, v = 0.5) => {
    if (!inside(x, y)) return
    mat[y * w + x] = m
    val[y * w + x] = v
  }
  const get = (x, y) => (inside(x, y) ? mat[y * w + x] : null)
  const light = (x, y) => (inside(x, y) ? val[y * w + x] : 0)
  const rect = (x, y, rw, rh, m, v) => { for (const j of range(0, rh)) for (const i of range(0, rw)) set(x + i, y + j, m, typeof v === 'function' ? v(i, j) : v) }
  const each = fn => { for (const y of range(0, h)) for (const x of range(0, w)) fn(x, y) }
  return { w, h, mat, val, set, get, light, rect, each }
}

// Palette indices of a painted layer under a phase. A material written as a hex colour ignores the light
const indexOf = new Map(atlas.slice(1).map(([r, g, b], i) => ['#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join(''), i + 1]))
export const develop = ({ w, h, mat, val }, phase) => {
  const out = new Uint8Array(w * h)
  for (const i of out.keys()) {
    const m = mat[i]
    if (!m) continue
    const ramp = LIGHT[m]?.[phase]
    out[i] = indexOf.get(ramp ? dither(ramp, clamp(val[i], 0, 1) * (ramp.length - 1), i % w, Math.floor(i / w)) : m)
  }
  return out
}

// True when an ordered dither of the given strength covers the pixel
export const cover = (strength, x, y) => strength > (bayer[mod(y, 4)][mod(x, 4)] + 0.5) / 16

export const sky = horizon => {
  const c = paint(), haze = noise(SIZE, 301, 4, 3)
  c.each((x, y) => c.set(x, y, 'sky', clamp((y - 40) / (horizon - 40), 0, 1) + (haze(x, y * 5) - 0.5) * 0.07))
  return c
}

// Four twinkle frames, in each of which a different eighth of the stars dims
export const stars = (horizon, seed) => {
  const rnd = random(seed)
  const list = range(0, 230).map(() => ({ x: Math.floor(rnd() * SIZE), y: Math.floor(rnd() ** 1.2 * (horizon - 12)), k: rnd(), f: Math.floor(rnd() * 8) }))
  return range(0, 4).map(f => {
    const c = paint(SIZE, horizon)
    for (const s of list) {
      const dim = s.f === f
      c.set(s.x, s.y, dim ? g2 : s.k > 0.8 ? white : s.k > 0.5 ? b5 : g3)
      if (s.k > 0.95 && !dim) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.set(s.x + dx, s.y + dy, b3)
    }
    return c
  })
}

// Disc with a halo of scattered pixels that thins out with distance
export const orb = (R, halo, body, glow, reach = 1) => {
  const n = (R + halo) * 2, c = paint(n, n), m = n / 2
  c.each((x, y) => {
    const u = x + 0.5 - m, v = y + 0.5 - m, d = Math.hypot(u, v)
    if (d < R) c.set(x, y, body(u / R, v / R, x, y))
    else if (d < R + halo && cover((1 - (d - R) / halo) ** 2 * 0.6 * reach, x, y)) c.set(x, y, glow)
  })
  return c
}
const sun = () => orb(13, 22, (u, v, x, y) => dither([a3, a4, n5, white], 2.1 - (u + v) * 0.8, x, y), a4)
const moon = () => orb(11, 16, (u, v, x, y) => {
  const crater = [[-0.2, -0.35, 0.24], [0.35, 0.1, 0.3], [-0.3, 0.4, 0.2]].some(([a, b, q]) => Math.hypot(u - a, v - b) < q)
  return crater ? g4 : dither([g4, g5, g6, white], 2 - (u + v) * 0.9, x, y)
}, b2)

// Cluster of discs lit from the top left. Flat ones are clouds, which wrap on x so they can drift
export const puffs = (c, discs, mat, { flat = true, gain = 1, speck = 0, rnd = null } = {}) => {
  const x0 = Math.floor(Math.min(...discs.map(([x, , d]) => x - d))), x1 = Math.ceil(Math.max(...discs.map(([x, , d]) => x + d)))
  const y0 = Math.floor(Math.min(...discs.map(([, y, d]) => y - d))), full = Math.ceil(Math.max(...discs.map(([, y, d]) => y + d)))
  const y1 = flat ? Math.round(Math.max(...discs.map(([, y, d]) => y + d * 0.62))) : full
  for (const y of range(y0, y1)) for (const x of range(x0, x1)) {
    let lit = -9
    for (const [a, b, d] of discs) {
      const u = (x + 0.5 - a) / d, v = (y + 0.5 - b) / d
      if (u * u + v * v < 1) lit = Math.max(lit, -(u * 0.45 + v * 0.9))
    }
    if (lit < -8) continue
    const drop = (y - y0) / (y1 - y0)
    c.set(flat ? mod(x, c.w) : x, y, mat, clamp((0.82 + lit * 0.3 - drop * 0.5) * gain + (rnd ? (rnd() - 0.5) * speck : 0), 0, 1))
  }
}
export const cloud = (c, x, y, s) => puffs(c, [[x, y, 9 * s], [x + 11 * s, y - 5 * s, 12 * s], [x + 25 * s, y - s, 9 * s], [x - 11 * s, y + 3 * s, 6 * s], [x + 36 * s, y + 3 * s, 6 * s], [x + 13 * s, y + 2 * s, 9 * s]], 'cloud')
// Long flat streaks of high cloud
export const streaks = (c, seed, y0, y1, level) => {
  const f = noise(SIZE, seed, 3, 4)
  for (const y of range(y0, y1)) for (const x of range(0, SIZE)) {
    const v = f(x, y * 5) - level - ((2 * y - y0 - y1) / (y1 - y0)) ** 2 * 0.4
    if (cover(v * 5, x, y)) c.set(x, y, 'cloud', 0.5 + v * 2)
  }
}

// Mountains from peaks of [x, height, slope], each in front of the ones before it.
// A face is lit on the left of a wandering ridge line and shaded on the right
export const mountains = (c, base, peaks, seed, { snow = Infinity, mat = 'mountain', fade = 0.35 } = {}) => {
  const rough = noise(SIZE, seed, 12, 4), facet = noise(SIZE, seed + 7, 10, 3)
  for (const [px, h, s] of peaks) for (const x of range(0, SIZE)) {
    const far = Math.abs(x - px), top = Math.round(base - h + far * s - (rough(x, px) - 0.5) * 15 * Math.min(1, far / 14))
    for (const y of range(Math.max(0, top), base)) {
      const down = y - (base - h), ridge = px + (facet(y * 2, px * 3 + seed) - 0.5) * down * 0.9
      const gully = facet(x * 2 + y, y) - 0.5
      const capped = h > snow && down < snow + (facet(x * 3, 40) - 0.5) * 34
      c.set(x, y, capped ? 'snow' : mat, (x < ridge ? 0.72 : 0.22) + gully * (capped ? 0.35 : 0.55) + (y === top ? 0.12 : 0) + clamp(down / h, 0, 1) ** 2 * (capped ? 0 : fade))
    }
  }
}

// Ground filled down from a crest function
export const hill = (c, crest, seed, { light = 0.72, fall = 0.0045, mat = 'grass', tuft = 0.22 } = {}) => {
  const f = noise(SIZE, seed, 8, 4)
  for (const x of range(0, SIZE)) {
    const top = Math.round(crest(x)), slope = clamp(crest(x + 3) - crest(x - 3), -5, 5)
    for (const y of range(Math.max(0, top), SIZE)) {
      const d = y - top
      c.set(x, y, mat, d === 0 ? light + 0.2 : light - d * fall - slope * 0.045 + (f(x, y * 3) - 0.5) * tuft * Math.min(2, 0.7 + d / 70))
    }
  }
}
// Grass blades over ground that is already painted, taller toward the viewer
export const blades = (c, seed, count, y0, y1) => {
  const rnd = random(seed)
  for (const _ of range(0, count)) {
    const x = Math.floor(rnd() * SIZE), y = Math.floor(mix(y0, y1, rnd() ** 0.7)), tall = 1 + Math.floor(((y - y0) / (y1 - y0)) * 4 * rnd())
    if (c.get(x, y) !== 'grass') continue
    const v = c.light(x, y)
    for (const j of range(0, tall + 1)) c.set(x + (j > 1 ? 1 : 0), y - j, 'grass', v + 0.2)
    c.set(x + 1, y, 'grass', v - 0.22)
  }
}
export const flowers = (c, seed, count, y0, y1, mats) => {
  const rnd = random(seed)
  for (const i of range(0, count)) {
    const x = Math.floor(rnd() * SIZE), y = Math.floor(mix(y0, y1, rnd()))
    if (c.get(x, y) !== 'grass' || c.get(x + 2, y) !== 'grass') continue
    const m = mats[i % mats.length]
    c.set(x, y, m, 0.95)
    if (y < mix(y0, y1, 0.35)) continue
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.set(x + dx, y + dy, m, dy > 0 || dx > 0 ? 0.6 : 0.85)
    c.set(x, y, 'gold', 0.6)
    c.set(x, y + 2, 'leaf', 0.3)
  }
}
export const tree = (c, x, y, s, seed = 1) => {
  const rnd = random(seed)
  c.rect(x - 1, y - 2 * s, Math.max(2, Math.round(s / 2)), 2 * s, 'wood', 0.4)
  for (const j of range(0, 1 + Math.round(s / 5))) for (const i of range(j - Math.round(s * 0.8), Math.round(s * 1.5) - j)) {
    if (c.get(x + i, y + j) === 'grass') c.set(x + i, y + j, 'grass', c.light(x + i, y + j) - 0.3)
  }
  puffs(c, [[x - s * 0.8, y - s * 2.4, s * 1.1], [x + s * 0.9, y - s * 2.3, s], [x, y - s * 3.3, s * 1.25], [x + s * 0.2, y - s * 2, s * 1.1]], 'leaf', { flat: false, rnd, speck: 0.24 })
}

// Round masonry tower lit from the left, with a crenellated crown wider than the body
export const tower = (c, x, y, w, h, crown = 3) => {
  const body = (i, j, wide) => {
    const u = i / (wide - 1), joint = j % 5 === 4 || (i + Math.floor(j / 5) * 5) % 10 === 0
    return 0.9 - u * 0.62 - (u < 0.08 ? 0.12 : 0) - (joint ? 0.11 : 0)
  }
  const wide = w + crown * 2
  c.rect(x, y, w, h, 'stone', (i, j) => body(i, j, w) - (j === 7 ? 0.3 : 0))
  c.rect(x - crown, y - 2, wide, 8, 'stone', (i, j) => body(i, 1, wide) + (j === 0 ? 0.1 : j === 7 ? -0.25 : 0.04))
  for (const i of range(0, wide)) if (i % 8 < 5) c.rect(x - crown + i, y - 7, 1, 5, 'stone', (_, j) => body(i, 1, wide) + (j === 0 ? 0.12 : 0.04))
}
// A dark window for the day and the matching lit one for the night layer
export const window = (c, x, y, w = 3, h = 6) => {
  c.rect(x, y, w, h, 'stone', 0)
  c.set(x, y, 'stone', 0.35)
  c.set(x + w - 1, y, 'stone', 0.25)
  c.rect(x, y + h, w, 1, 'stone', 0.75)
}
export const lit = (c, x, y, w = 3, h = 6) => {
  for (const j of range(y - 12, y + h + 12)) for (const i of range(x - 10, x + w + 10)) {
    const d = Math.hypot(i + 0.5 - x - w / 2, (j + 0.5 - y - h / 2) * 0.8)
    if (d < 9 && cover((1 - d / 9) * 0.5, i, j) && !c.get(i, j)) c.set(i, j, a2)
  }
  c.rect(x, y + 1, w, h - 1, a3)
  c.rect(x + 1, y, w - 2, 1, a3)
  c.rect(x + 1, y + 2, w - 2, h - 3, a4)
}

// Short horizontal glints on water that take turns across the frames
export const shimmer = (y0, y1, seed, count, frames = 4) => {
  const rnd = random(seed)
  const list = range(0, count).map(() => {
    const t = rnd() ** 1.5
    return { x: Math.floor(rnd() * SIZE), y: Math.floor(mix(2, y1 - y0, t)), w: 2 + Math.round(t * 9 + rnd() * 3), f: Math.floor(rnd() * frames) }
  })
  return range(0, frames).map(f => {
    const c = paint(SIZE, y1 - y0)
    for (const s of list) {
      const on = mod(f - s.f, frames), w = on === 1 ? s.w : Math.max(1, s.w - 3)
      if (on < 3) c.rect(s.x + ((s.w - w) >> 1), s.y, w, 1, 'glint', on === 1 ? 0.9 : 0.45)
    }
    return c
  })
}

// The layers every scene starts with. Sun and moon paths are given for the centre of the disc
const centred = (cell, { from, to, top }) => ({ from: from.map(v => v - cell.w / 2), to: to.map(v => v - cell.w / 2), top: top - cell.w / 2 })
export const skyLayers = (horizon, seed, { moon: m, sun: s }) => [
  { name: 'sky', phased: true, cells: [sky(horizon)] },
  { name: 'stars', cells: stars(horizon, seed), fps: 0.8, opacity: NIGHT },
  { name: 'moon', cells: [moon()], arc: { rise: 18.5, set: 5.75, ...centred(moon(), m) }, opacity: [[4.75, 1], [5.5, 0], [19.5, 0], [20.75, 1]] },
  { name: 'sun', cells: [sun()], arc: { rise: 5.75, set: 19.75, ...centred(sun(), s) } },
]
export const cloudLayer = (name, drift, draw) => {
  const c = paint(SIZE, 260)
  draw(c)
  return { name, phased: true, cells: [c], drift }
}
