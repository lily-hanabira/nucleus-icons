// A sheet with lines and shapes on it, and the small pictures that covers and pages of books share
import { ink, a2, a3, n5 } from '../lib.mjs'
import { range, mod, clamp, random } from '../pixels.mjs'
import { field } from '../texture-lib.mjs'
import { sheet, wide } from './print.mjs'

export const TAU = Math.PI * 2, soft = field(9301, 5, 4), fine = field(9302, 20, 2)

export const board = (w, h, back = null) => {
  const s = sheet(w, h, back), m = (w - 1) / 2
  const line = (x0, y0, x1, y1, c, t = 0.6) => {
    const dx = x1 - x0, dy = y1 - y0, long = dx * dx + dy * dy || 1
    for (const y of range(Math.floor(Math.min(y0, y1) - t), Math.ceil(Math.max(y0, y1) + t) + 1)) for (const x of range(Math.floor(Math.min(x0, x1) - t), Math.ceil(Math.max(x0, x1) + t) + 1)) {
      const k = clamp(((x - x0) * dx + (y - y0) * dy) / long, 0, 1)
      if (Math.hypot(x - x0 - dx * k, y - y0 - dy * k) <= t) s.set(x, y, c)
    }
  }
  const path = (points, c, t) => { for (const [i, p] of points.entries()) if (i) line(...points[i - 1], ...p, c, t) }
  const poly = (points, c) => {
    const ys = points.map(p => p[1])
    for (const y of range(Math.floor(Math.min(...ys)), Math.ceil(Math.max(...ys)) + 1)) for (const x of range(0, w)) {
      let within = false
      for (const [i, [ax, ay]] of points.entries()) {
        const [bx, by] = points[(i + 1) % points.length]
        if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) within = !within
      }
      if (within) s.set(x, y, c)
    }
  }
  const circle = (x, y, r, c, t = 0.6) => s.oval(x, y, r + t, r + t, (u, v) => (Math.hypot(u, v) * (r + t) >= r - t ? c : null))
  const star = (x, y, r, n, c, { skip = 2, turn = -Math.PI / 2, t } = {}) => {
    for (const i of range(0, n)) line(...[i, i + skip].flatMap(k => [x + Math.cos(turn + (k / n) * TAU) * r, y + Math.sin(turn + (k / n) * TAU) * r]), c, t)
  }
  const rays = (x, y, r0, r1, n, c, t) => {
    for (const i of range(0, n)) {
      const a = (i / n) * TAU, far = i % 2 ? r1 : r1 * 0.82
      line(x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * far, y + Math.sin(a) * far, c, t)
    }
  }
  const frame = (d, c, t = 1) => { for (const [x, y, a, b] of [[d, d, w - d * 2, t], [d, h - d - t, w - d * 2, t], [d, d, t, h - d * 2], [w - d - t, d, t, h - d * 2]]) s.rect(x, y, a, b, c) }
  // Scrolls for the corners of a frame
  const scrolls = (d, r, c) => {
    for (const [x, y, u, v] of [[d, d, 1, 1], [w - 1 - d, d, -1, 1], [d, h - 1 - d, 1, -1], [w - 1 - d, h - 1 - d, -1, -1]]) {
      for (const i of range(0, 26)) s.set(x + u * (r + Math.cos(i * 0.28) * r * (1 - i / 30) * 0.62), y + v * (r + Math.sin(i * 0.28) * r * (1 - i / 30) * 0.62), c)
      line(x, y, x + u * r * 0.6, y + v * r * 0.6, c)
    }
  }
  const leafy = (x, y, way, size, c) => s.oval(x + way * size, y, size, size * 0.5, (u, v) => (Math.abs(v) < 0.15 ? null : c))
  // As large as fits, on one line or more
  const title = (lines, y, c, { shadow, small, step, x = m + 0.5 } = {}) => {
    const big = !small && Math.max(...lines.map(l => wide(l) * 2)) < w - 8
    for (const [i, l] of lines.entries()) big ? s.large(l, x, y + i * (step ?? 14), c, shadow) : s.word(l, x, y + i * (step ?? 10), c, { tall: true, shadow })
  }
  return Object.assign(s, { m, line, path, poly, circle, star, rays, frame, scrolls, leafy, title })
}
// Points given round 0, 0 put at a spot, r times as large
const at = (x, y, r, points) => points.map(([u, v]) => [x + u * r, y + v * r])

export const eye = (s, x, y, r, c, iris, pupil) => {
  for (const i of range(0, 41)) {
    const u = i / 20 - 1, v = (1 - u * u) * r * 0.62
    s.set(x + u * r * 1.5, y - v, c)
    s.set(x + u * r * 1.5, y + v, c)
  }
  s.oval(x, y, r * 0.56, r * 0.56, iris)
  s.oval(x, y, r * 0.16, r * 0.45, pupil)
}
export const skull = (s, x, y, r, c, dark) => {
  s.oval(x, y, r, r * 0.92, c)
  s.rect(x - r * 0.52, y + r * 0.5, r * 1.1, r * 0.75, c)
  for (const k of [-1, 1]) s.oval(x + k * r * 0.42, y + r * 0.12, r * 0.28, r * 0.3, dark)
  s.poly(at(x, y, r, [[0, 0.35], [-0.16, 0.7], [0.16, 0.7]]), dark)
  for (const k of [-2, -1, 0, 1, 2]) s.rect(x + k * r * 0.2, y + r * 0.92, 1, r * 0.34, dark)
}
export const flame = (s, x, y, r, colours) => {
  for (const [i, k] of [1, 0.66, 0.36].entries()) s.poly(at(x, y + r * (1 - k) * 0.85, r * k, [[0, -1.5], [0.35, -0.8], [0.3, -0.4], [0.62, -0.75], [0.8, 0.1], [0.5, 0.75], [0, 1], [-0.5, 0.75], [-0.8, 0.1], [-0.45, -0.5], [-0.3, -0.2], [-0.2, -0.9]]), colours[i])
}
export const flake = (s, x, y, r, c) => {
  for (const i of range(0, 6)) {
    const a = (i / 6) * TAU + Math.PI / 6, u = Math.cos(a), v = Math.sin(a)
    s.line(x, y, x + u * r, y + v * r, c)
    for (const d of [0.45, 0.72]) for (const o of [-1, 1]) s.line(x + u * r * d, y + v * r * d, x + u * r * d + Math.cos(a + o) * r * 0.26, y + v * r * d + Math.sin(a + o) * r * 0.26, c)
  }
}
export const tree = (s, x, y, r, c) => {
  const grow = (x0, y0, a, d, n) => {
    const x1 = x0 + Math.cos(a) * d, y1 = y0 + Math.sin(a) * d
    s.line(x0, y0, x1, y1, c, n > 3 ? 1.2 : 0.6)
    if (n) for (const k of [-0.5, 0.42]) grow(x1, y1, a + k, d * 0.74, n - 1)
  }
  grow(x, y + r * 0.35, -Math.PI / 2, r * 0.42, 4)
  for (const k of [-1, -0.4, 0.4, 1]) s.line(x, y + r * 0.35, x + k * r * 0.6, y + r * (0.95 - Math.abs(k) * 0.25), c)
}
export const crown = (s, x, y, r, c, gem) => {
  s.poly(at(x, y, r, [[-1, 0.5], [-1, -0.45], [-0.5, 0.02], [0, -0.75], [0.5, 0.02], [1, -0.45], [1, 0.5]]), c)
  s.rect(x - r, y + r * 0.65, r * 2, 2, c)
  for (const k of [-0.6, 0, 0.6]) s.oval(x + k * r, y + r * 0.28, 1.6, 1.6, gem)
}
export const dragon = (s, x, y, r, c, dot) => {
  s.path(at(x, y, r, [[0.9, 0.95], [0.55, 1.05], [0.1, 0.85], [0.25, 0.45], [0.05, 0.1], [-0.2, -0.35], [-0.05, -0.75], [-0.45, -0.85]]), c, r * 0.1)
  s.poly(at(x, y, r, [[-0.15, -0.3], [0.2, -1.05], [0.45, -0.75], [0.95, -0.9], [0.72, -0.4], [0.9, -0.05], [0.5, -0.1], [0.2, 0.2]]), c)
  s.poly(at(x, y, r, [[-0.1, -0.95], [-0.45, -1.02], [-0.85, -0.72], [-0.5, -0.66], [-0.1, -0.62]]), c)
  for (const [u, v] of [[-0.2, 0.55], [0.35, 0.9]]) s.line(x + 0.12 * r, y + 0.4 * r, x + u * r, y + v * r, c, r * 0.06)
  s.set(x - r * 0.42, y - r * 0.82, dot)
}
export const ship = (s, x, y, r, c, sail) => {
  s.poly(at(x, y, r, [[-1, 0.35], [1.05, 0.25], [0.7, 0.75], [-0.7, 0.75]]), c)
  for (const [k, h] of [[-0.45, 0.9], [0.05, 1.2], [0.55, 0.85]]) {
    s.line(x + k * r, y + r * 0.35, x + k * r, y - h * r, c)
    for (const i of [0, 0.48]) s.poly(at(x + k * r, y - (h - i) * r, r, [[-0.2, 0.1], [0.18, 0.1], [0.26, 0.48], [-0.2, 0.48]]), sail)
  }
  for (const k of [0, 1, 2]) for (const i of range(0, Math.round(r * 2.6))) s.set(x - r * 1.3 + i, y + r * (0.85 + k * 0.2) + Math.sin(i / 2.2 + k * 2) * 1.2, c)
}
export const castle = (s, x, y, r, c, lit) => {
  for (const [k, a, h] of [[-0.75, 0.32, 0.8], [0, 0.42, 1.25], [0.72, 0.32, 0.95]]) {
    s.rect(x + (k - a / 2) * r, y + r * (0.8 - h), a * r, h * r, c)
    s.poly(at(x + k * r, y, r, [[-a * 0.75, 0.8 - h], [0, 0.3 - h], [a * 0.75, 0.8 - h]]), c)
    s.rect(x + k * r - 1, y + r * (0.95 - h), 2, 4, lit)
  }
  s.rect(x - r * 0.8, y + r * 0.35, r * 1.6, r * 0.45, c)
  s.oval(x, y + r * 0.8, r * 0.16, r * 0.3, (u, v) => (v < 0 ? lit : null))
}
export const globe = (s, x, y, r, c, land) => {
  if (land) for (const [u, v, a, b] of [[-0.4, -0.3, 0.35, 0.3], [-0.2, 0.35, 0.2, 0.4], [0.4, -0.2, 0.35, 0.35], [0.45, 0.35, 0.2, 0.25]]) s.oval(x + u * r, y + v * r, a * r, b * r, land)
  s.circle(x, y, r, c)
  for (const k of [-0.5, 0, 0.5]) s.line(x - Math.sqrt(1 - k * k) * r, y + k * r, x + Math.sqrt(1 - k * k) * r, y + k * r, c, 0.5)
  for (const i of range(0, 60)) s.set(x + Math.cos((i / 60) * TAU) * r * 0.45, y + Math.sin((i / 60) * TAU) * r, c)
  s.line(x, y - r, x, y + r, c, 0.5)
}
export const fern = (s, x, y, r, c) => {
  s.line(x - r * 0.1, y + r, x + r * 0.1, y - r, c)
  for (const i of range(0, 11)) {
    const t = i / 11, w = r * 0.62 * (1 - t) + 2, v = y + r * (0.8 - t * 1.7), u = x + r * (-0.1 + t * 0.2)
    for (const k of [-1, 1]) {
      s.line(u, v, u + k * w, v - w * 0.45, c)
      s.line(u + k * w * 0.5, v - w * 0.22 - 1, u + k * w * 0.8, v - w * 0.36 - 2, c)
    }
  }
}
export const bloom = (s, x, y, r, petal, heart, n = 5) => {
  for (const i of range(0, n)) s.oval(x + Math.cos((i / n) * TAU - 1.57) * r * 0.62, y + Math.sin((i / n) * TAU - 1.57) * r * 0.62, r * 0.44, r * 0.44, petal)
  s.oval(x, y, r * 0.3, r * 0.3, heart)
}
export const bird = (s, x, y, r, [back, breast, dark]) => {
  s.oval(x, y, r, r * 0.66, (u, v) => (v > 0.1 && u < 0.4 ? breast : back))
  s.oval(x - r * 0.75, y - r * 0.55, r * 0.46, r * 0.44, back)
  s.poly(at(x, y, r, [[0.6, -0.3], [1.9, 0.35], [1.7, 0.6], [0.6, 0.4]]), dark)
  s.poly(at(x, y, r, [[-1.15, -0.65], [-1.6, -0.45], [-1.1, -0.38]]), a2)
  s.set(x - r * 0.85, y - r * 0.62, ink)
  for (const k of [-0.1, 0.25]) s.line(x + k * r, y + r * 0.6, x + k * r, y + r * 1.1, dark)
}
export const flask = (s, x, y, r, c, brew) => {
  s.poly(at(x, y, r, [[-0.75, 0.8], [-0.36, 0.1], [0.36, 0.1], [0.75, 0.8]]), brew)
  s.path(at(x, y, r, [[-0.22, -0.95], [-0.22, -0.2], [-0.85, 0.9], [0.85, 0.9], [0.22, -0.2], [0.22, -0.95]]), c, 0.9)
  s.rect(x - r * 0.36, y - r * 1.05, r * 0.74, 2, c)
  for (const [u, v] of [[-0.1, 0.4], [0.2, 0.6], [0.05, -0.35], [-0.05, -1.35], [0.2, -1.6]]) s.circle(x + u * r, y + v * r, 1.4, c, 0.5)
}
export const harp = (s, x, y, r, c) => {
  s.path(at(x, y, r, [[0.5, 1], [-0.6, 0.75], [-0.75, -0.7], [-0.3, -1], [0.15, -0.6], [0.7, -0.8], [0.5, 1]]), c, 1)
  for (const i of range(0, 6)) s.line(x + r * (-0.45 + i * 0.17), y - r * (0.8 - Math.abs(i - 2) * 0.06), x + r * (-0.4 + i * 0.16), y + r * (0.72 + i * 0.03), c, 0.45)
}
export const planet = (s, x, y, r, [dark, mid, light], ring) => {
  s.ball(x, y, r, r, [dark, mid, light])
  for (const i of range(0, 3)) for (const u of range(Math.round(-r * 0.8), Math.round(r * 0.8))) s.set(x + u, y - r * 0.3 + i * r * 0.35 + u * 0.12, light)
  if (ring) for (const i of range(0, 160)) {
    const a = (i / 160) * TAU, u = Math.cos(a) * r * 1.8, v = Math.sin(a) * r * 0.45 + u * 0.25
    if (v > u * 0.25 || Math.hypot(u, v) > r) for (const k of [0, 1]) s.set(x + u, y + v + k, ring)
  }
}
export const atom = (s, x, y, r, c, heart) => {
  for (const a of [0, Math.PI / 3, -Math.PI / 3]) for (const i of range(0, 120)) {
    const u = Math.cos((i / 120) * TAU) * r, v = Math.sin((i / 120) * TAU) * r * 0.36
    s.set(x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a), c)
  }
  s.oval(x, y, r * 0.16, r * 0.16, heart)
}
export const bear = (s, x, y, r, [dark, fur, pale]) => {
  for (const k of [-1, 1]) {
    s.oval(x + k * r * 0.72, y - r * 0.72, r * 0.34, r * 0.34, fur)
    s.oval(x + k * r * 0.72, y - r * 0.72, r * 0.18, r * 0.18, pale)
  }
  s.oval(x, y + r * 1.75, r * 1.05, r * 1.15, fur)
  s.oval(x, y + r * 1.85, r * 0.62, r * 0.75, pale)
  s.oval(x, y, r, r * 0.9, fur)
  s.oval(x, y + r * 0.34, r * 0.42, r * 0.34, pale)
  s.oval(x, y + r * 0.2, r * 0.15, r * 0.11, ink)
  s.line(x, y + r * 0.28, x, y + r * 0.45, ink, 0.5)
  for (const k of [-1, 1]) {
    s.oval(x + k * r * 0.38, y - r * 0.12, r * 0.09, r * 0.12, ink)
    s.oval(x + k * r * 0.95, y + r * 1.5, r * 0.28, r * 0.5, dark)
  }
}
export const town = (s, y, c, lit, seed, tall = 26) => {
  const rnd = random(seed)
  let x = 0
  while (x < s.w) {
    const a = 5 + Math.floor(rnd() * 9), h = 8 + Math.floor(rnd() * tall)
    s.rect(x, y - h, a, s.h - y + h, c)
    for (const j of range(0, Math.floor(h / 4))) for (const i of range(0, Math.floor(a / 3))) if (rnd() > 0.55) s.set(x + 1 + i * 3, y - h + 2 + j * 4, lit)
    x += a
  }
}
export const runes = (s, x, y, n, c, seed, size = 5, upright) => {
  const rnd = random(seed)
  for (const i of range(0, n)) {
    const u = upright ? x : x + i * (size + 2), v = upright ? y + i * (size + 3) : y
    s.line(u, v, u, v + size, c, 0.5)
    for (const _ of [0, 1]) {
      const a = rnd() * size * 0.7
      s.line(u, v + a, u + size * 0.6, v + a + (rnd() - 0.5) * size, c, 0.5)
    }
  }
}
// Two rings with signs between them
export const ringed = (s, x, y, r, c, seed) => {
  const rnd = random(seed)
  s.circle(x, y, r, c)
  s.circle(x, y, r * 0.78, c, 0.5)
  for (const i of range(0, 14)) {
    const a = (i / 14) * TAU, u = x + Math.cos(a) * r * 0.89, v = y + Math.sin(a) * r * 0.89
    s.set(u, v, c)
    s.set(u + (rnd() > 0.5 ? 1 : -1), v, c)
    s.set(u + Math.cos(a), v + Math.sin(a), c)
  }
}
// Combed colours, as on the paper of old bindings
export const marbling = (x, y, colours) => colours[Math.floor(mod(soft(x, y) * 15 + fine(x, y) * 0.6, colours.length))]
export const palm = (s, x, y, r, trunk, leaf) => {
  s.line(x - r * 0.4, y + r * 3, x, y, trunk, 1.4)
  for (const a of [-2.7, -2, -1.2, -0.4, 0.2]) s.path([[x, y], [x + Math.cos(a) * r * 0.6, y - 2 + Math.sin(a) * r * 0.5], [x + Math.cos(a) * r, y + 4 + Math.sin(a) * r * 0.4]], leaf, 1.2)
}
export const sun = (s, x, y, r) => {
  s.oval(x, y, r, r, a3)
  s.rays(x, y, r * 1.2, r * 2.6, 32, a3)
  s.circle(x, y, r * 0.65, n5)
}
