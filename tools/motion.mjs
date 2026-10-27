// Motion: the animated Nucleus boot logo and the Windows 98 style loading bars, written as frame sets under src/motion
import { ink, g3, g4, g5, white, a1, a2, a3, a4, n5, r, circle, S, F, H, rasterise, writeFrames, dims } from './lib.mjs'

// Mask helpers on a [w, h] frame, masks are Uint8Array w*h
const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i)
const blank = size => new Uint8Array(dims(size)[0] * dims(size)[1])
const at = (m, size) => {
  const [w, h] = dims(size)
  return (x, y) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x] === 1
}
const erode = (m, size) => {
  const [w, h] = dims(size), out = blank(size), a = at(m, size)
  for (const y of range(0, h)) for (const x of range(0, w)) {
    if (a(x, y) && a(x - 1, y) && a(x + 1, y) && a(x, y - 1) && a(x, y + 1)) out[y * w + x] = 1
  }
  return out
}
const sub = (m, n) => m.map((v, i) => (v && !n[i] ? 1 : 0))
const inter = (m, n) => m.map((v, i) => (v && n[i] ? 1 : 0))
const edge = (m, size) => sub(m, erode(m, size))
const path = (m, size) => {
  const [w, h] = dims(size)
  let d = ''
  for (const y of range(0, h)) {
    let x = 0
    while (x < w) {
      let run = 0
      while (x + run < w && m[y * w + x + run]) run++
      if (run) d += r(x, y, run, 1)
      x += run || 1
    }
  }
  return d
}
const rad = deg => (deg * Math.PI) / 180
// Band of constant width w along an ellipse rotated by deg, and the half of the plane on the near side of its major axis
const ellipse = (size, cx, cy, rx, ry, w, deg) => {
  const [W, H2] = dims(size), m = blank(size), c = Math.cos(rad(deg)), s = Math.sin(rad(deg))
  const pts = range(0, 720).map(i => {
    const t = (i * Math.PI) / 360, px = rx * Math.cos(t), py = ry * Math.sin(t)
    return [cx + px * c - py * s, cy + px * s + py * c]
  })
  for (const y of range(0, H2)) for (const x of range(0, W)) {
    if (pts.some(([px, py]) => Math.hypot(x + 0.5 - px, y + 0.5 - py) < w / 2)) m[y * W + x] = 1
  }
  return m
}
const near = (size, cx, cy, deg) => {
  const [W, H2] = dims(size), m = blank(size), c = Math.cos(rad(deg)), s = Math.sin(rad(deg))
  for (const y of range(0, H2)) for (const x of range(0, W)) {
    if (-(x + 0.5 - cx) * s + (y + 0.5 - cy) * c > 0) m[y * W + x] = 1
  }
  return m
}

// Gold ramp from shade to light
const gold = [a1, a2, a3, a4, n5]
const step = (c, k) => gold[Math.max(0, Math.min(gold.length - 1, gold.indexOf(c) + k))]

// Faceted sphere as in brand.mjs, with the seam dither offset by phase [dx, dy] so the sheen creeps between frames
const sphere = (size, d, ox, oy, seeds, band, [dx, dy]) => {
  const [W, H2] = dims(size)
  const disc = rasterise(circle(d, ox, oy), size), inside = erode(disc, size), rim = edge(inside, size)
  const cx = ox + d / 2, cy = oy + d / 2
  const by = new Map(gold.map(c => [c, '']))
  for (const y of range(0, H2)) for (const x of range(0, W)) {
    if (!inside[y * W + x]) continue
    const ds = seeds.map(([sx, sy, c]) => [Math.hypot(x + 0.5 - sx, y + 0.5 - sy), c]).sort((p, q) => p[0] - q[0])
    const [[d1, c1], [d2, c2]] = ds
    let c = c1
    if (gold.indexOf(c2) < gold.indexOf(c1) && d2 - d1 < band) {
      const t = ([[0, 2], [3, 1]][(y + dy) % 2][(x + dx) % 2] + 0.5) / 4
      if (t < 0.5 * (1 - (d2 - d1) / band)) c = c2
    }
    if (rim[y * W + x]) c = step(c, x + 0.5 - cx + y + 0.5 - cy < 0 ? 1 : -1)
    by.set(c, by.get(c) + r(x, y, 1, 1))
  }
  return [F(ink, path(edge(disc, size), size)), ...[...by].filter(([, p]) => p).map(([c, p]) => F(c, p))]
}

// Chrome ring split into the half behind the sphere and the half in front, plus a point on its ellipse at angle t
const ring = (size, cx, cy, rx, ry, w, deg) => {
  const band = ellipse(size, cx, cy, rx, ry, w, deg)
  const front = near(size, cx, cy, deg)
  const half = m => [F(ink, path(edge(m, size), size)), S(g4, path(erode(m, size), size))]
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg))
  const point = t => {
    const px = rx * Math.cos(rad(t)), py = ry * Math.sin(rad(t))
    const x = cx + px * c - py * s, y = cy + px * s + py * c
    return { x, y, front: -(x - cx) * s + (y - cy) * c > 0 }
  }
  return { back: half(sub(band, front)), front: half(inter(band, front)), point }
}

// Bevelled orb of diameter d with an ink outline and a glint
const orb = (d, ox, oy, fill) => [
  F(ink, circle(d, ox, oy)),
  S(fill, circle(d - 2, ox + 1, oy + 1)),
  F(white, d > 7 ? r(ox + 2, oy + 2, 2, 1) + r(ox + 2, oy + 3, 1, 1) : r(ox + 2, oy + 2, 1, 1)),
]
// Floating dust: single g4 pixels with a g6 halo
const dots = pts => H(g4, ...pts.map(([x, y]) => r(x, y, 1, 1)))

// Boot logo: the 64 brand mark centred on a 96 x 64 frame, orbs circling their rings, sheen creeping, dust blinking
const logo = () => {
  const size = [96, 64], cx = 48, cy = 32, n = 12
  const a = ring(size, cx, cy, 28, 11, 5, -30), b = ring(size, cx, cy, 28, 14, 5, 240)
  const seeds = [
    [36, 20, n5], [49, 16, a4], [61, 22, a3], [32, 32, a3], [45, 30, a4], [59, 34, a2],
    [37, 43, a2], [49, 45, a3], [62, 46, a1],
  ]
  const dust = [[14, 12], [56, 5], [72, 9], [80, 36], [74, 57], [20, 56]]
  // One pixel dither shift every three frames, walking around the 2x2 cell so frame 12 steps back to frame 1
  const phases = [[0, 0], [1, 0], [1, 1], [0, 1]]
  // Orbs: ring, diameter, fill, start angle. The angle steps a twelfth of a turn per frame
  const orbs = [[a, 9, a3, 15], [a, 9, g4, 195], [b, 7, g4, 165]]
  return range(0, n).map(i => {
    const placed = orbs.map(([rg, d, fill, t0]) => {
      const p = rg.point(t0 + (i * 360) / n)
      return { front: p.front, layers: orb(d, Math.round(p.x - d / 2), Math.round(p.y - d / 2), fill) }
    })
    const side = f => placed.filter(p => p.front === f).flatMap(p => p.layers)
    return [
      dots(dust.filter((_, k) => (i - 2 * k + n) % n < 8)),
      ...a.back, ...b.back,
      ...side(false),
      ...sphere(size, 38, 29, 13, seeds, 1.5, phases[Math.floor(i / 3)]),
      F(white, r(35, 19, 4, 2), r(36, 18, 2, 1), r(36, 21, 2, 1)),
      ...a.front, ...b.front,
      ...side(true),
    ]
  })
}

// Loading bar frame: ink outline with clipped corners, sunken g4 trough with a g3 shade row and g5 highlight row
const barW = 96, barH = 12, trough = { x: 1, y: 1, w: 94, h: 10 }
const barFrame = () => [
  F(ink, r(1, 0, barW - 2, barH), r(0, 1, barW, barH - 2)),
  F(g4, r(trough.x, trough.y, trough.w, trough.h)),
  F(g3, r(trough.x, trough.y, trough.w, 1)),
  F(g5, r(trough.x, trough.y + trough.h - 1, trough.w, 1)),
]
// Columns of the trough from x0 for w pixels, clipped to the trough, as a run list of [x, w]
const clip = (x0, w) => {
  const x1 = Math.max(trough.x, x0), x2 = Math.min(trough.x + trough.w, x0 + w)
  return x2 > x1 ? [[x1, x2 - x1]] : []
}
const fillCol = (fill, x, w, y = trough.y, h = trough.h) => (w > 0 ? [F(fill, r(x, y, w, h))] : [])

// Marquee: a 24px gold comet, a2 tail through a 2x2 dither into a3 then a4 head, sliding 6px per frame and wrapping
const segW = 24
const segment = x0 => {
  const bands = [[a2, 4], [null, 4], [a3, 8], [null, 4], [a4, 4]]
  const layers = []
  let col = 0
  for (const [i, [fill, w]] of bands.entries()) {
    for (const k of range(0, w)) {
      const x = x0 + col + k
      if (x < trough.x || x >= trough.x + trough.w) continue
      if (fill) layers.push(F(fill, r(x, trough.y, 1, trough.h)))
      else {
        const [lo, hi] = [bands[i - 1][0], bands[i + 1][0]]
        for (const y of range(trough.y, trough.y + trough.h)) layers.push(F((k + y) % 2 ? hi : lo, r(x, y, 1, 1)))
      }
    }
    col += w
  }
  for (const [x, w] of clip(x0, segW)) layers.push(F(a4, r(x, trough.y, w, 1)))
  return layers
}
const bar = () => range(0, 16).map(i => {
  const x = (2 + i * 6) % barW
  return [...barFrame(), ...segment(x), ...segment(x - barW)]
})

// Determinate bar: frame i fills i times 4 percent of the trough in a3 with an a4 highlight row and an a2 end cap
const barProgress = () => range(0, 26).map(i => {
  const w = Math.round((trough.w * i * 4) / 100)
  return [
    ...barFrame(),
    ...fillCol(a3, trough.x, w),
    ...fillCol(a4, trough.x, w, trough.y, 1),
    ...fillCol(a2, trough.x + w - 1, w > 0 ? 1 : 0),
  ]
})

const out = process.argv[2] || 'out'
writeFrames(out, 'logo', [96, 64], logo(), 8)
writeFrames(out, 'bar', [barW, barH], bar(), 12)
writeFrames(out, 'bar-progress', [barW, barH], barProgress(), 1)
