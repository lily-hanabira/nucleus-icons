// Pixel helpers shared by the wallpaper and scene painters: seeded random numbers, ordered dither and noise
export const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i)
export const mod = (v, n) => ((v % n) + n) % n
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const mix = (a, b, t) => a + (b - a) * t

// Seeded random numbers, so a redraw always gives the same tile
export const random = seed => {
  let s = seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Ordered dither: v runs from 0 to ramp.length - 1
export const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
export const dither = (ramp, v, x, y) => {
  const c = clamp(v, 0, ramp.length - 1), i = Math.floor(c)
  return ramp[Math.min(ramp.length - 1, i + (c - i > (bayer[mod(y, 4)][mod(x, 4)] + 0.5) / 16 ? 1 : 0))]
}

// Periodic value noise summed over octaves, roughly 0 to 1. cells is a count, or [across, down] for stretched noise
export const noise = (n, seed, cells, octaves = 3) => {
  const [across, down] = Array.isArray(cells) ? cells : [cells, cells]
  const layers = range(0, octaves).map(o => {
    const c = across * 2 ** o, d = down * 2 ** o, rnd = random(seed + o * 101), grid = range(0, c * d).map(rnd)
    return { c, d, at: (i, j) => grid[mod(j, d) * c + mod(i, c)], amp: 0.5 ** o }
  })
  const total = layers.reduce((s, l) => s + l.amp, 0)
  const ease = t => t * t * (3 - 2 * t)
  return (x, y) => layers.reduce((sum, { c, d, at, amp }) => {
    const u = (x / n) * c, v = (y / n) * d, i = Math.floor(u), j = Math.floor(v), fx = ease(u - i), fy = ease(v - j)
    return sum + amp * mix(mix(at(i, j), at(i + 1, j), fx), mix(at(i, j + 1), at(i + 1, j + 1), fx), fy)
  }, 0) / total
}
