// Wallpapers: seamless desktop tiles written as SVGs under src/wallpapers.
// Every plot wraps around the tile edges, so a tile repeats in both directions without a seam.
import { writeFileSync, mkdirSync } from 'node:fs'
import { ramps, emit, ink, g1, g2, g3, g4, g5, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, a2, a3, a4, p1, n1, n2, n3, n4, k1, k2, k3 } from './lib.mjs'

const [t1, t2, t3, t4] = ramps.teal
const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i)
const mod = (v, n) => ((v % n) + n) % n
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const mix = (a, b, t) => a + (b - a) * t

// Seeded random numbers, so a redraw always gives the same tile
const random = seed => {
  let s = seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Square canvas that wraps on both axes
const canvas = (n, fill) => {
  const px = Array(n * n).fill(fill)
  const get = (x, y) => px[mod(y, n) * n + mod(x, n)]
  const set = (x, y, c) => { px[mod(y, n) * n + mod(x, n)] = c }
  const rect = (x, y, w, h, c) => { for (const j of range(0, h)) for (const i of range(0, w)) set(x + i, y + j, c) }
  const each = fn => { for (const y of range(0, n)) for (const x of range(0, n)) set(x, y, fn(x, y, get(x, y))) }
  return { n, px, get, set, rect, each }
}

// Shortest offset from a to b on a wrapped axis
const wrap = (d, n) => mod(d + n / 2, n) - n / 2

// Ordered dither: v runs from 0 to ramp.length - 1
const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
const dither = (ramp, v, x, y) => {
  const c = clamp(v, 0, ramp.length - 1), i = Math.floor(c)
  return ramp[Math.min(ramp.length - 1, i + (c - i > (bayer[mod(y, 4)][mod(x, 4)] + 0.5) / 16 ? 1 : 0))]
}

// Periodic value noise summed over octaves, roughly 0 to 1
const noise = (n, seed, cells, octaves = 3) => {
  const layers = range(0, octaves).map(o => {
    const c = cells * 2 ** o, rnd = random(seed + o * 101), grid = range(0, c * c).map(rnd)
    return { c, at: (i, j) => grid[mod(j, c) * c + mod(i, c)], amp: 0.5 ** o }
  })
  const total = layers.reduce((s, l) => s + l.amp, 0)
  const ease = t => t * t * (3 - 2 * t)
  return (x, y) => layers.reduce((sum, { c, at, amp }) => {
    const u = (x / n) * c, v = (y / n) * c, i = Math.floor(u), j = Math.floor(v), fx = ease(u - i), fy = ease(v - j)
    return sum + amp * mix(mix(at(i, j), at(i + 1, j), fx), mix(at(i, j + 1), at(i + 1, j + 1), fx), fy)
  }, 0) / total
}

// Relief of a mask: one tone on its upper left edges, the other cast just outside its lower right edges
const emboss = (c, mask, light, dark, face) => {
  const on = (x, y) => mask[mod(y, c.n) * c.n + mod(x, c.n)]
  c.each((x, y, old) => {
    if (on(x, y)) return !on(x - 1, y) || !on(x, y - 1) ? light : face ?? old
    return on(x - 1, y - 1) || on(x, y - 1) ? dark : old
  })
}

const tiles = {}

// Fair weather clouds built from overlapping puffs, lit from the top left
tiles.sky = () => {
  const c = canvas(128, b4)
  const clouds = [
    [[34, 40, 13], [49, 33, 17], [66, 40, 13], [21, 46, 8], [79, 46, 8], [50, 45, 12]],
    [[104, 92, 10], [116, 87, 13], [130, 93, 10], [94, 97, 6], [140, 97, 6]],
    [[58, 105, 6], [66, 102, 8], [75, 106, 6]],
    [[108, 18, 5], [115, 15, 7], [123, 19, 5]],
  ]
  for (const puffs of clouds) {
    const base = Math.max(...puffs.map(([, y, d]) => y + d)) - 5
    const top = Math.min(...puffs.map(([, y, d]) => y - d))
    c.each((x, y, old) => {
      const cx = puffs[0][0], px = cx + wrap(x - cx, 128), py = puffs[0][1] + wrap(y - puffs[0][1], 128)
      if (py > base) return old
      const inside = puffs.map(([a, b, d]) => [(px + 0.5 - a) / d, (py + 0.5 - b) / d]).filter(([u, v]) => u * u + v * v < 1)
      if (!inside.length) return old
      const lit = Math.max(...inside.map(([u, v]) => -(u * 0.45 + v * 0.9)))
      const drop = (py - top) / (base - top)
      return dither([b5, b6, white], 2.15 + lit * 0.9 - drop * 1.35, x, y)
    })
  }
  return c
}

// Sunlight on the floor of a swimming pool
tiles.pool = () => {
  const c = canvas(128, b3), rnd = random(21), cells = 4, step = 128 / cells
  const pts = range(0, cells * cells).map(i => [((i % cells) + 0.15 + rnd() * 0.7) * step, (Math.floor(i / cells) + 0.15 + rnd() * 0.7) * step])
  const depth = noise(128, 5, 3, 2), tau = (Math.PI * 2) / 128
  c.each((x, y) => {
    const u = x + 4 * Math.sin(tau * (2 * y + 10)) + 2 * Math.sin(tau * (5 * y + x))
    const v = y + 4 * Math.sin(tau * (2 * x + 40)) + 2 * Math.sin(tau * (4 * x + y))
    const [f1, f2] = pts.map(([px, py]) => Math.hypot(wrap(u - px, 128), wrap(v - py, 128))).sort((p, q) => p - q)
    const line = clamp(1 - (f2 - f1) / 9, 0, 1)
    return dither([b3, b4, b5, b6], 0.35 + depth(x, y) * 0.8 + line * line * 2, x, y)
  })
  return c
}

// A bed of leaves, darker ones underneath
tiles.meadow = () => {
  const c = canvas(128, gr1), rnd = random(4)
  const leaf = (cx, cy, len, deg, dark, mid, lit) => {
    const ca = Math.cos(deg), sa = Math.sin(deg), wide = len * 0.36
    for (const j of range(-len, len + 1)) for (const i of range(-len, len + 1)) {
      const u = (i * ca + j * sa) / len, v = -i * sa + j * ca
      if (Math.abs(u) >= 1) continue
      const half = wide * (1 - u * u) * (1 - 0.25 * u), side = v * (ca - sa) < 0
      if (Math.abs(v) > half) continue
      const edge = Math.abs(v) > half - 1
      c.set(cx + i, cy + j, edge && !side ? gr1 : Math.abs(v) < 0.55 ? dark : edge ? lit : side ? mid : dark === gr1 ? mid : dark)
    }
  }
  const layer = (count, len, tones) => {
    const g = Math.round(Math.sqrt(count)), s = 128 / g
    const spots = range(0, g * g).map(i => [((i % g) + rnd()) * s, (Math.floor(i / g) + rnd()) * s]).sort(() => rnd() - 0.5)
    for (const [x, y] of spots) leaf(Math.round(x), Math.round(y), Math.round(len * (0.8 + rnd() * 0.4)), rnd() * Math.PI * 2, ...tones)
  }
  layer(100, 13, [gr1, gr1, gr2])
  layer(64, 13, [gr1, gr2, gr2])
  layer(25, 12, [gr2, gr2, gr3])
  return c
}

// Cherry blossom and loose petals, for the Bloom desktop
tiles.blossom = () => {
  const c = canvas(128, k3), drift = noise(128, 12, 2, 2)
  c.each((x, y) => dither([k2, k3], 0.42 + drift(x, y) * 0.8, x, y))
  const flower = (cx, cy, R, turn) => {
    const hit = (i, j) => {
      const d = Math.hypot(i, j), a = mod(Math.atan2(j, i) - turn, (Math.PI * 2) / 5) - Math.PI / 5
      const notch = Math.abs(a) < 0.13 ? 0.16 : 0
      return d < R * (0.5 + 0.5 * Math.pow(Math.cos((a * 5) / 2), 0.55) - notch) ? { d, a } : null
    }
    for (const j of range(-R - 1, R + 2)) for (const i of range(-R - 1, R + 2)) {
      const h = hit(i, j)
      if (!h) continue
      const rim = !hit(i + 1, j) || !hit(i, j + 1) || !hit(i - 1, j) || !hit(i, j - 1)
      const v = 1.5 - (h.d < R * 0.45 ? 0.7 : 0) - ((i + j) / R) * 0.5
      c.set(cx + i, cy + j, rim ? k1 : dither([k3, white], v - 0.4, cx + i, cy + j))
    }
    for (const k of range(0, 5)) {
      const t = turn + Math.PI / 5 + (k * Math.PI * 2) / 5
      for (const q of range(2, Math.round(R * 0.42))) c.set(cx + Math.round(Math.cos(t) * q), cy + Math.round(Math.sin(t) * q), k1)
      c.set(cx + Math.round(Math.cos(t) * R * 0.45), cy + Math.round(Math.sin(t) * R * 0.45), a3)
    }
    c.rect(cx - 1, cy - 1, 3, 3, a3)
    c.set(cx - 1, cy - 1, a4)
    c.set(cx + 1, cy + 1, a2)
  }
  const petal = (cx, cy, deg) => {
    const ca = Math.cos(deg), sa = Math.sin(deg)
    for (const j of range(-5, 6)) for (const i of range(-5, 6)) {
      const u = (i * ca + j * sa) / 5.2, v = (-i * sa + j * ca) / 3.4
      if (u * u + v * v < 1) c.set(cx + i, cy + j, u * u + v * v > 0.5 && i + j > 0 ? k1 : i + j < 1 ? white : k3)
    }
  }
  flower(30, 30, 18, 0.3)
  flower(92, 54, 14, 1.1)
  flower(44, 94, 15, 0.8)
  flower(106, 112, 19, 0.1)
  for (const p of [[66, 18, 0.5], [84, 88, 2.2], [8, 66, 1.2], [62, 62, 2.8], [114, 20, 0.9], [74, 120, 1.9], [14, 112, 0.2]]) petal(...p)
  return c
}

// Soap bubbles rising through teal water
tiles.bubbles = () => {
  const c = canvas(128, t2), deep = noise(128, 31, 2, 2)
  c.each((x, y) => dither([t1, t2, t3], 0.55 + deep(x, y) * 0.75, x, y))
  const bubble = (cx, cy, R) => {
    for (const j of range(-R, R)) for (const i of range(-R, R)) {
      const u = i + 0.5, v = j + 0.5, d = Math.hypot(u, v), s = (u + v) / d
      if (d >= R) continue
      if (d >= R - 1) c.set(cx + i, cy + j, s < 0.3 ? t4 : t3)
      else if (R > 7 && d >= R * 0.72 && d < R * 0.72 + Math.max(1.2, R * 0.1) && s < -1.12) c.set(cx + i, cy + j, white)
      else if (R > 7 && d >= R * 0.74 && d < R * 0.74 + 1.2 && s > 1.2) c.set(cx + i, cy + j, t4)
      else c.set(cx + i, cy + j, dither([t2, t3], (d / R) ** 3 * 0.9, cx + i, cy + j))
    }
    if (R <= 7 && R > 3) c.rect(cx - Math.ceil(R / 2), cy - Math.ceil(R / 2), 2, 1, white)
  }
  for (const b of [[34, 36, 22], [92, 22, 13], [98, 84, 25], [40, 98, 15], [66, 60, 8], [68, 10, 5], [122, 48, 7], [14, 74, 6], [62, 118, 7], [10, 112, 4], [72, 86, 3], [118, 8, 3], [60, 78, 4], [8, 6, 5]]) bubble(...b)
  return c
}

// The Nucleus atom pressed into blue, set on a half drop
tiles.orbits = () => {
  const c = canvas(128, b2), mask = new Uint8Array(128 * 128)
  const plot = (x, y) => { mask[mod(Math.round(y), 128) * 128 + mod(Math.round(x), 128)] = 1 }
  const disc = (cx, cy, R) => { for (const j of range(-R, R + 1)) for (const i of range(-R, R + 1)) if (i * i + j * j <= R * R + 1) plot(cx + i, cy + j) }
  for (const [cx, cy] of [[32, 32], [96, 96]]) {
    for (const [k, deg] of [-30, 30, 90].entries()) {
      const a = (deg * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a)
      const at = t => [cx + 27 * Math.cos(t) * ca - 10 * Math.sin(t) * sa, cy + 27 * Math.cos(t) * sa + 10 * Math.sin(t) * ca]
      for (const i of range(0, 720)) {
        const [x, y] = at((i * Math.PI) / 360)
        plot(x, y)
      }
      const [ex, ey] = at([0.5, 2.6, 4.2][k])
      disc(Math.round(ex), Math.round(ey), 3)
    }
    disc(cx, cy, 6)
  }
  for (const [x, y] of [[96, 32], [32, 96]]) disc(x, y, 2)
  for (const [x, y] of [[64, 0], [0, 64]]) disc(x, y, 1)
  emboss(c, mask, b3, b1)
  return c
}

// Slate masonry with the Bastion tower carved into one block
tiles.bastion = () => {
  const c = canvas(128, ink), rough = noise(128, 9, 16, 2), rnd = random(17)
  const block = (x, y, w, h, tone) => {
    for (const j of range(0, h - 1)) for (const i of range(0, w - 1)) {
      const edge = i === 0 || j === 0 ? 1 : i === w - 2 || j === h - 2 ? -1 : 0
      const corner = (i === 0 || i === w - 2) && (j === 0 || j === h - 2)
      if (corner) continue
      c.set(x + i, y + j, edge ? (edge > 0 ? g2 : ink) : dither([ink, g1, g2], tone + (rough(x + i, y + j) - 0.5) * 0.9, x + i, y + j))
    }
  }
  const courses = [[0, [40, 24, 40, 24]], [20, [32, 40, 24, 32]], [8, [24, 40, 40, 24]], [28, [40, 24, 32, 32]]]
  for (const row of range(0, 8)) {
    const [shift, widths] = courses[row % 4]
    let x = shift + (row > 3 ? 52 : 0)
    for (const w of widths) {
      block(x, row * 16, w, 16, 1 + (rnd() - 0.5) * 0.35)
      x += w
    }
  }
  const tower = ['##..##..##..##', '##..##..##..##', '##############', '##############', '.############.', '..##########..', '..##########..', '..####..####..', '..###....###..', '..###....###..', '..###....###..', '..###....###..', '..###....###..', '.####....####.', '##############', '##############']
  const mask = new Uint8Array(128 * 128)
  block(40, 48, 32, 32, 1)
  tower.forEach((line, j) => [...line].forEach((ch, i) => { if (ch === '#') mask[(56 + j) * 128 + 48 + i] = 1 }))
  // Carved in rather than raised, so the light and shade swap
  emboss(c, mask, ink, g3, ink)
  return c
}

// Brushed steel plates held by a rivet in each corner
tiles.rivets = () => {
  const c = canvas(64, g4), rnd = random(3)
  for (const y of range(0, 64)) {
    for (const _ of range(0, 2)) {
      const x = Math.floor(rnd() * 64), w = 10 + Math.floor(rnd() * 30)
      const tone = rnd() < 0.62 ? g5 : g3
      for (const i of range(0, w)) if (tone === g5 || i % 4 === 0) if ((x + i + y) % 2 === 0) c.set(x + i, y, tone)
    }
  }
  c.rect(0, 0, 64, 1, g5)
  c.rect(0, 0, 1, 64, g5)
  c.rect(0, 62, 64, 1, g3)
  c.rect(62, 0, 1, 64, g3)
  c.rect(0, 63, 64, 1, g2)
  c.rect(63, 0, 1, 64, g2)
  const rivet = ['..###..', '.#WWo#.', '#WWoos#', '#Wooos#', '#oooss#', '.#sss#d', '..###dd', '...ddd.']
  const key = { '#': g2, W: white, o: g5, s: g4, d: g3 }
  for (const [x, y] of [[4, 4], [52, 4], [4, 52], [52, 52]]) {
    rivet.forEach((line, j) => [...line].forEach((ch, i) => { if (key[ch]) c.set(x + i, y + j, key[ch]) }))
  }
  return c
}

// Plaited straw, two over and two under
tiles.weave = () => {
  const c = canvas(64, n2), rnd = random(40), S = 8
  const grain = range(0, 16).map(() => range(0, S).map(() => rnd()))
  c.each((x, y) => {
    const i = Math.floor(x / S), j = Math.floor(y / S), over = mod(i + j, 4) < 2
    const along = over ? x : y, across = over ? y % S : x % S
    const strand = over ? j : 8 + i
    // Position within the run of two cells this strand spends on top
    const run = over ? mod(x + j * S, 4 * S) : mod(y + (i - 2) * S, 4 * S)
    if (across === S - 1) return n1
    if (run === 2 * S - 1) return n1
    if (run === 0 || run === 2 * S - 2) return n2
    if (across === 0) return n4
    if (across === S - 2) return n2
    const g = grain[strand][across]
    return dither([n2, n3, n4], 1 + (g - 0.5) * 0.7 + Math.sin((run / (2 * S)) * Math.PI) * 0.45 - 0.2, along, across)
  })
  return c
}

// Seigaiha, the overlapping wave scale pattern
tiles.waves = () => {
  const c = canvas(64, b2)
  for (const row of range(-2, 12)) for (const col of range(-1, 4)) {
    const cx = col * 32 + (mod(row, 2) ? 16 : 0), cy = row * 8 + 16
    for (const j of range(-16, 0)) for (const i of range(-16, 16)) {
      const x = cx + i, y = cy + j, d = Math.hypot(i + 0.5, j + 0.5)
      if (d >= 16 || x < 0 || y < 0 || x > 63 || y > 63) continue
      c.set(x, y, d >= 15 ? b1 : d >= 13 ? b4 : d >= 10 ? b3 : d >= 8 ? b4 : d >= 5 ? b2 : d >= 3 ? b3 : b2)
    }
  }
  return c
}

// Dark circuit board, traces routed on an eight pixel grid
tiles.circuit = () => {
  const c = canvas(128, ink), rnd = random(88), G = 16, S = 8
  const used = new Set(), links = new Set()
  const key = (x, y) => `${mod(x, G)},${mod(y, G)}`
  const dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]
  const routes = []
  for (const _ of range(0, 400)) {
    let x = Math.floor(rnd() * G), y = Math.floor(rnd() * G)
    if (used.has(key(x, y))) continue
    let d = Math.floor(rnd() * 4) * 2
    const path = [[x, y]], mine = [key(x, y)], goal = 4 + Math.floor(rnd() * 9)
    used.add(key(x, y))
    while (path.length < goal) {
      const turns = rnd() < 0.72 ? [0, 1, -1] : [1, -1, 0]
      const next = turns.map(t => mod(d + t, 8)).find(q => {
        const [dx, dy] = dirs[q]
        // A diagonal may not cross another diagonal between the same four nodes
        return !used.has(key(x + dx, y + dy)) && !(dx && dy && links.has(`${key(x + dx, y)}|${key(x, y + dy)}`))
      })
      if (next === undefined) break
      const [dx, dy] = dirs[next]
      links.add(`${key(x, y)}|${key(x + dx, y + dy)}`)
      links.add(`${key(x + dx, y + dy)}|${key(x, y)}`)
      x += dx
      y += dy
      d = next
      path.push([x, y])
      mine.push(key(x, y))
      used.add(key(x, y))
    }
    if (path.length > 2) routes.push(path)
    else for (const k of mine) used.delete(k)
  }
  for (const path of routes) {
    path.slice(1).forEach(([x, y], i) => {
      const [px, py] = path[i], dx = x - px, dy = y - py
      for (const s of range(0, S + 1)) {
        c.set(px * S + 4 + dx * s, py * S + 4 + dy * s, t1)
        if (dy === 0 || dx) c.set(px * S + 4 + dx * s, py * S + 5 + dy * s, g1)
        else c.set(px * S + 5 + dx * s, py * S + 4 + dy * s, g1)
      }
    })
  }
  for (const [i, path] of routes.entries()) {
    for (const [x, y] of [path[0], path.at(-1)]) {
      const cx = x * S + 4, cy = y * S + 4
      c.rect(cx - 1, cy - 2, 3, 5, t1)
      c.rect(cx - 2, cy - 1, 5, 3, t1)
      c.rect(cx - 1, cy - 1, 3, 3, ink)
      if (i % 6 === 0) c.rect(cx - 1, cy - 1, 3, 3, t2)
    }
  }
  return c
}

// Deep space with a faint nebula
tiles.night = () => {
  const c = canvas(128, ink), cloud = noise(128, 64, 3, 4), hue = noise(128, 77, 2, 2), rnd = random(5)
  c.each((x, y) => {
    // A drifting diagonal band, bent by noise so it never reads as a stripe
    const bend = cloud(x, y) - 0.5, band = Math.cos(((x + y) / 128 + bend * 1.6) * Math.PI * 2)
    const v = 0.16 + band * 0.26 + bend * 1.5
    return dither([ink, hue(x, y) + bend * 0.5 > 0.5 + (bayer[y % 4][x % 4] - 7.5) / 60 ? p1 : b1], Math.min(v, 0.8), x, y)
  })
  for (const i of range(0, 64)) c.set(Math.floor(rnd() * 128), Math.floor(rnd() * 128), [g2, g3, g3, b4, g5][i % 5])
  const star = (x, y, arm, core, glow) => {
    for (const i of range(1, arm + 1)) for (const [dx, dy] of [[i, 0], [-i, 0], [0, i], [0, -i]]) c.set(x + dx, y + dy, i === 1 && arm > 1 ? b5 : glow)
    c.set(x, y, core)
  }
  for (const [x, y, arm] of [[24, 30, 3], [98, 72, 3], [70, 14, 1], [112, 24, 1], [46, 66, 1], [12, 96, 1], [66, 108, 2], [118, 116, 1], [84, 44, 1]]) star(x, y, arm, white, b2)
  return c
}

const svg = (name, { n, px }) => emit(n, px, name)

const out = new URL('../src/wallpapers/', import.meta.url)
mkdirSync(out, { recursive: true })
for (const [name, draw] of Object.entries(tiles)) writeFileSync(new URL(`${name}.svg`, out), svg(name, draw()))
console.log(`wallpapers: ${Object.keys(tiles).length} tiles`)
