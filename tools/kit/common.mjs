// Ramps and shapes shared by the world kit painters
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, p4, n1, n2, n3, n4, n5, k1, k2, k3 } from '../lib.mjs'
import { clamp, mod } from '../pixels.mjs'
import { field, tau } from '../texture-lib.mjs'

const [t1, t2, t3, t4] = ramps.teal
export const tone = {
  black: [ink, ink, g1, g2], iron: [ink, g1, g2, g3], steel: [g1, g2, g3, g4, g5], chrome: [g1, g3, g5, white], stone: [g2, g3, g4, g5], pale: [g3, g4, g5, g6, white], white: [g4, g5, g6, white],
  cream: [n3, n4, n5, white], sand: [n2, n3, n4, n5], mud: [n1, n2, n3, n4], dark: [ink, n1, n1, n2], brown: [ink, n1, n2, n3], oak: [n1, n2, n3, n4], cherry: [r1, n1, a1, n2], pine: [n2, n3, n4, n5],
  red: [r1, r2, r3, r4], deepRed: [ink, r1, r1, r2], rust: [n1, a1, a2, n3], gold: [a1, a2, a3, a4, white], bronze: [ink, n1, a1, a2, n3], blue: [b1, b2, b3, b4], navy: [ink, b1, b1, b2], sky: [b3, b4, b5, b6, white],
  teal: [t1, t2, t3, t4], green: [gr1, gr2, gr3, gr4], deepGreen: [ink, gr1, gr1, gr2], purple: [p1, p2, p3, p4], pink: [k1, k2, k3, white], yellow: [a2, a3, a4, n5], orange: [a1, a2, a3, a4],
}

// Pixels to the nearest side of a repeating block, and how far inside a box, 0 or less outside it
export const fold = (x, n) => Math.min(mod(x, n), n - 1 - mod(x, n))
export const box = (x, y, x0, y0, x1, y1) => Math.min(x - x0, x1 - x, y - y0, y1 - y) + 1
// Rise from 0 to 1 over w pixels
export const up = (d, w) => clamp(d / w, 0, 1)
export const dome = (d, r) => (d < r ? Math.sqrt(1 - (d / r) ** 2) : 0)
// Distance to the nearest point of a lattice
export const lattice = (x, y, w, h = w, ox = 0, oy = 0) => Math.hypot(mod(x - ox + w / 2, w) - w / 2, mod(y - oy + h / 2, h) - h / 2)
export const center = (x, y, cx = 31.5, cy = 31.5) => Math.hypot(x - cx, y - cy)

// Honeycomb: how far inside its cell a pixel is, and which cell that is. Five cells across and six rows down
export const hexes = (x, y) => {
  const w = 12.8, h = 64 / 3, near = [[0, 0], [w / 2, h / 2]].map(([ox, oy]) => {
    const i = Math.round((x - ox) / w), j = Math.round((y - oy) / h)
    return { d: Math.hypot(x - ox - i * w, y - oy - j * h), id: mod(i, 5) + mod(j, 3) * 10 + (ox ? 5 : 0) }
  }).sort((a, b) => a.d - b.d)
  const u = [[w, 0], [-w, 0], [w / 2, h / 2], [-w / 2, h / 2], [w / 2, -h / 2], [-w / 2, -h / 2]]
  const c = near[0], i = c.id % 10 >= 5 ? [w / 2, h / 2] : [0, 0], px = x - i[0] - Math.round((x - i[0]) / w) * w, py = y - i[1] - Math.round((y - i[1]) / h) * h
  return { id: c.id, gap: Math.min(...u.map(([a, b]) => Math.hypot(px - a, py - b))) - c.d }
}

// Wood grain running across the tile, around 0.5
export const grain = (seed, lines = 6, warp = 9, strength = 1) => {
  const a = field(seed, 4, 3), f = field(seed + 1, [4, 24], 2)
  return (x, y) => 0.5 + (Math.sin(y * tau * lines + (a(x, y * 2) - 0.5) * warp) * 0.17 + (f(x, y) - 0.5) * 0.5) * strength
}
export const soft = field(9001, 4, 4), rough = field(9002, 10, 3), fine = field(9003, 16, 2), hair = field(9004, [5, 24], 2)

// Small pictures as rows of text. A dot is empty, anything else is a mark
export const stamp = rows => (x, y) => {
  const row = rows[y]
  return row !== undefined && row[x] !== undefined && row[x] !== '.' && row[x] !== ' ' ? row[x] : null
}
