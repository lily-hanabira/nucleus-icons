// Brand marks at 16, 32 and 64: the Bastion Nucleus orb, a faceted gold sphere with two chrome orbital rings, and the
// World Kit, a world with a chrome ring that is still being put together from blocks round a core of the same gold
import { ink, g3, g4, g5, white, a1, a2, a3, a4, n5, b1, b2, b3, b4, b5, gr1, gr2, gr3, gr4, r, circle, S, F, H, write, rasterise } from './lib.mjs'

// Mask helpers, masks are Uint8Array size*size
const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i)
const blank = size => new Uint8Array(size * size)
const at = (m, size) => (x, y) => x >= 0 && y >= 0 && x < size && y < size && m[y * size + x] === 1
const erode = (m, size) => {
  const out = blank(size), a = at(m, size)
  for (const y of range(0, size)) for (const x of range(0, size)) {
    if (a(x, y) && a(x - 1, y) && a(x + 1, y) && a(x, y - 1) && a(x, y + 1)) out[y * size + x] = 1
  }
  return out
}
const sub = (m, n) => m.map((v, i) => (v && !n[i] ? 1 : 0))
const inter = (m, n) => m.map((v, i) => (v && n[i] ? 1 : 0))
const edge = (m, size) => sub(m, erode(m, size))
const path = (m, size) => {
  let d = ''
  for (const y of range(0, size)) {
    let x = 0
    while (x < size) {
      let w = 0
      while (x + w < size && m[y * size + x + w]) w++
      if (w) d += r(x, y, w, 1)
      x += w || 1
    }
  }
  return d
}
// Band of constant width w along an ellipse rotated by deg, and the half of the plane on the near side of its major axis
const ellipse = (size, cx, cy, rx, ry, w, deg) => {
  const m = blank(size), c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180)
  const pts = range(0, 720).map(i => {
    const t = (i * Math.PI) / 360, px = rx * Math.cos(t), py = ry * Math.sin(t)
    return [cx + px * c - py * s, cy + px * s + py * c]
  })
  for (const y of range(0, size)) for (const x of range(0, size)) {
    if (pts.some(([px, py]) => Math.hypot(x + 0.5 - px, y + 0.5 - py) < w / 2)) m[y * size + x] = 1
  }
  return m
}
const near = (size, cx, cy, deg) => {
  const m = blank(size), c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180)
  for (const y of range(0, size)) for (const x of range(0, size)) {
    if (-(x + 0.5 - cx) * s + (y + 0.5 - cy) * c > 0) m[y * size + x] = 1
  }
  return m
}

// Gold ramp from shade to light
const gold = [a1, a2, a3, a4, n5]
const step = (c, k) => gold[Math.max(0, Math.min(gold.length - 1, gold.indexOf(c) + k))]

// Faceted sphere: ink disc, Voronoi facets from seeds [x, y, colour] clipped to the disc. The lighter facet at each
// seam shades into its darker neighbour through a 2x2 Bayer band, the darker side stays crisp so the edge still reads.
// A one pixel rim is one step lighter top left and one step darker bottom right
const sphere = (size, d, ox, oy, seeds, band) => {
  const disc = rasterise(circle(d, ox, oy), size), inside = erode(disc, size), rim = edge(inside, size)
  const cx = ox + d / 2, cy = oy + d / 2
  const by = new Map(gold.map(c => [c, '']))
  for (const y of range(0, size)) for (const x of range(0, size)) {
    if (!inside[y * size + x]) continue
    const ds = seeds.map(([sx, sy, c]) => [Math.hypot(x + 0.5 - sx, y + 0.5 - sy), c]).sort((p, q) => p[0] - q[0])
    const [[d1, c1], [d2, c2]] = ds
    let c = c1
    if (gold.indexOf(c2) < gold.indexOf(c1) && d2 - d1 < band) {
      const t = ([[0, 2], [3, 1]][y % 2][x % 2] + 0.5) / 4
      if (t < 0.5 * (1 - (d2 - d1) / band)) c = c2
    }
    if (rim[y * size + x]) c = step(c, x + 0.5 - cx + y + 0.5 - cy < 0 ? 1 : -1)
    by.set(c, by.get(c) + r(x, y, 1, 1))
  }
  return [F(ink, path(edge(disc, size), size)), ...[...by].filter(([, p]) => p).map(([c, p]) => F(c, p))]
}

// Chrome ring as a band between two ellipses, split into the half behind the sphere and the half in front.
// Thick rings carry ink edges and a bevelled g4 body, thin rings are a g4 line with a g5 run on the top arc
const ring = (size, cx, cy, rx, ry, w, deg, body = g4) => {
  const band = ellipse(size, cx, cy, rx, ry, w, deg)
  const front = near(size, cx, cy, deg)
  const half = m => (w > 1
    ? [F(ink, path(edge(m, size), size)), S(body, path(erode(m, size), size))]
    : [F(body, path(m, size)), F(g5, path(m.map((v, i) => (v && i % size < cx && Math.floor(i / size) < cy ? 1 : 0)), size))])
  return { back: half(sub(band, front)), front: half(inter(band, front)) }
}

// Bevelled orb of diameter d with an ink outline and a glint
const orb = (d, ox, oy, fill) => [
  F(ink, circle(d, ox, oy)),
  S(fill, circle(d - 2, ox + 1, oy + 1)),
  F(white, d > 7 ? r(ox + 2, oy + 2, 2, 1) + r(ox + 2, oy + 3, 1, 1) : r(ox + 2, oy + 2, 1, 1)),
]
// Floating dust: single g4 pixels with a g6 halo
const dots = pts => H(g4, ...pts.map(([x, y]) => r(x, y, 1, 1)))

const big = () => {
  const size = 64, cx = 30, cy = 32
  const a = ring(size, cx, cy, 28, 11, 5, -30), b = ring(size, cx, cy, 28, 14, 5, 240)
  const seeds = [
    [18, 20, n5], [31, 16, a4], [43, 22, a3], [14, 32, a3], [27, 30, a4], [41, 34, a2],
    [19, 43, a2], [31, 45, a3], [44, 46, a1],
  ]
  return [
    dots([[8, 14], [38, 5], [52, 8], [59, 36], [55, 57], [12, 58]]),
    ...a.back, ...b.back,
    ...sphere(size, 38, 11, 13, seeds, 1.5),
    F(white, r(17, 19, 4, 2), r(18, 18, 2, 1), r(18, 21, 2, 1)),
    ...a.front, ...b.front,
    ...orb(9, 50, 13, a3),
    ...orb(9, 2, 42, g4),
    ...orb(7, 43, 44, g4),
  ]
}

const mid = () => {
  const size = 32, cx = 16, cy = 16
  const a = ring(size, cx, cy, 12.5, 5, 1, -30), b = ring(size, cx, cy, 12.5, 5, 1, 240)
  const seeds = [[10, 10, n5], [17, 8, a4], [9, 18, a3], [16, 16, a3], [22, 14, a2], [14, 24, a2], [23, 23, a1]]
  return [
    ...a.back, ...b.back,
    ...sphere(size, 20, 6, 6, seeds, 2),
    F(white, r(9, 10, 2, 1), r(9, 11, 1, 1)),
    ...a.front, ...b.front,
    ...orb(7, 23, 7, a3),
    ...orb(7, 2, 19, g4),
  ]
}

const small = () => {
  const size = 16
  const a = ring(size, 8, 8, 7, 2.5, 1, -30, g3)
  return [
    ...a.back,
    F(ink, circle(10, 3, 3)),
    S(a3, circle(8, 4, 4)),
    F(a4, r(5, 5, 3, 1), r(5, 6, 2, 2)),
    F(white, r(5, 5, 1, 1)),
    ...a.front,
    F(ink, r(13, 3, 1, 1), r(12, 4, 3, 1), r(13, 5, 1, 1)),
    F(g5, r(13, 4, 1, 1)),
  ]
}

// World Kit: pixels of one colour each, gathered into a path per colour
const painted = (size, at) => {
  const by = new Map()
  for (const y of range(0, size)) for (const x of range(0, size)) {
    const c = at(x, y)
    if (c) by.set(c, (by.get(c) ?? '') + r(x, y, 1, 1))
  }
  return [...by].map(([c, d]) => F(c, d))
}
const sea = [b1, b2, b3, b4, b5], land = [gr1, gr2, gr3, gr4, gr4]
// seeds are facets as [x, y, shade], lands are [x, y, rx, ry], and a cell of the grid is missing when gone says so.
// Where it is, the core shows on the faces left behind: lit from above, dark on the side
const world = (size, d, ox, oy, seeds, lands, cell, gone, depth) => {
  const disc = rasterise(circle(d, ox, oy), size), cx = ox + d / 2, cy = oy + d / 2, missing = (x, y) => gone(Math.floor((x - ox) / cell), Math.floor((y - oy) / cell))
  const body = disc.map((v, i) => (v && !missing(i % size, Math.floor(i / size)) ? 1 : 0)), has = at(body, size), whole = at(disc, size), rim = edge(erode(disc, size), size)
  return painted(size, (x, y) => {
    if (!has(x, y)) return null
    if (!has(x - 1, y) || !has(x + 1, y) || !has(x, y - 1) || !has(x, y + 1)) return ink
    const open = (dx, dy) => range(1, depth + 2).some(k => whole(x + dx * k, y + dy * k) && missing(x + dx * k, y + dy * k))
    if (open(0, -1)) return a4
    if (open(1, 0)) return a2
    const px = x + 0.5, py = y + 0.5, [, , shade] = seeds.reduce((best, q) => (Math.hypot(px - q[0], py - q[1]) < Math.hypot(px - best[0], py - best[1]) ? q : best))
    const tone = Math.max(0, Math.min(4, shade + (rim[y * size + x] ? (px - cx + py - cy < 0 ? 1 : -1) : 0)))
    return (lands.some(([lx, ly, rx, ry]) => ((px - lx) / rx) ** 2 + ((py - ly) / ry) ** 2 < 1) ? land : sea)[tone]
  })
}
// A loose block seen from a corner, w pixels to each side of the middle, with an ink outline
const block = (size, ox, oy, w, [top, left, right], tall = w) => {
  const face = (x, y) => {
    const i = x - ox, d = i < w ? i : 2 * w - 1 - i, t = (w - 1 - d) >> 1, b = w - 1 - t, j = y - oy
    if (i < 0 || i >= 2 * w || j < t || j >= b + tall) return null
    return j < b ? top : i < w ? left : right
  }
  return painted(size, (x, y) => face(x, y) ?? (face(x - 1, y) || face(x + 1, y) || face(x, y - 1) || face(x, y + 1) ? ink : null))
}

const kitBig = () => {
  const size = 64, a = ring(size, 28, 36, 29, 10, 5, 24)
  const seeds = [[15, 24, 4], [28, 22, 3], [40, 28, 2], [12, 36, 3], [25, 35, 3], [38, 40, 1], [17, 47, 2], [29, 50, 1], [42, 50, 0]]
  return [
    dots([[6, 12], [33, 5], [60, 34], [8, 59], [50, 58]]),
    ...a.back,
    ...world(size, 42, 7, 15, seeds, [[18, 24, 9, 5], [14, 30, 5, 6], [22, 31, 4, 3], [33, 44, 8, 5], [36, 50, 5, 5], [12, 47, 4, 3]], 7, (i, j) => i - j > 2, 3),
    F(white, r(14, 21, 4, 2), r(15, 20, 2, 1), r(15, 23, 2, 1)),
    ...a.front,
    ...block(size, 35, 13, 6, [gr4, gr3, gr2]),
    ...block(size, 49, 23, 6, [b5, b4, b2]),
    ...block(size, 47, 3, 6, [a4, a3, a2]),
    ...orb(9, 1, 17, g4),
    ...orb(9, 47, 45, a3),
  ]
}
const kitMid = () => {
  const size = 32, a = ring(size, 14, 18, 14, 5, 1, 24)
  const seeds = [[8, 12, 4], [14, 11, 3], [19, 15, 2], [7, 19, 3], [13, 18, 3], [19, 21, 1], [10, 24, 2], [17, 25, 1]]
  return [
    ...a.back,
    ...world(size, 20, 4, 8, seeds, [[9, 12, 4.5, 2.5], [7.5, 16, 2.5, 3], [16, 22, 4, 2.8], [8, 24, 2, 1.5]], 5, (i, j) => i - j > 1, 2),
    F(white, r(8, 11, 2, 1), r(8, 12, 1, 1)),
    ...a.front,
    ...block(size, 16, 5, 3, [gr4, gr3, gr2]),
    ...block(size, 23, 10, 3, [b5, b4, b2]),
    ...block(size, 22, 1, 3, [a4, a3, a2]),
    ...orb(5, 23, 22, a3),
  ]
}
const kitSmall = () => {
  const size = 16, a = ring(size, 7, 9, 7, 2.5, 1, 24, g3)
  return [
    ...world(size, 11, 2, 4, [[5, 7, 3], [9, 9, 2], [6, 12, 2], [10, 13, 1]], [[5.5, 7.5, 2.6, 1.6], [9, 12, 2.2, 1.6]], 4, (i, j) => i > 1 && j < 1, 1),
    F(white, r(4, 6, 1, 1)),
    ...a.front,
    F(ink, r(11, 0, 4, 1), r(10, 1, 1, 4), r(15, 1, 1, 4), r(11, 5, 4, 1)),
    F(a4, r(11, 1, 4, 2)), F(a3, r(11, 3, 2, 2)), F(a2, r(13, 3, 2, 2)),
  ]
}

write(process.argv[2] || 'out', { 'brand/nucleus': { 16: small(), 32: mid(), 64: big() }, 'brand/world-kit': { 16: kitSmall(), 32: kitMid(), 64: kitBig() } })
