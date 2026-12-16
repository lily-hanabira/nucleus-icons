// Noise on and around a ball, shared by what is worked out from directions: worlds, and skies of both kinds
import { range, clamp, mix, random } from '../pixels.mjs'

export const TAU = Math.PI * 2
export const smooth = (v, a, b) => {
  const t = clamp((v - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

// Noise in three dimensions, about 0 to 1
export const noise3 = seed => {
  const rnd = random(seed), table = range(0, 4096).map(rnd), hash = (i, j, k) => table[(Math.imul(i, 73) ^ Math.imul(j, 1237) ^ Math.imul(k, 2971)) & 4095], ease = t => t * t * t * (t * (t * 6 - 15) + 10)
  return ([x, y, z]) => {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = ease(x - i), v = ease(y - j), w = ease(z - k), row = (b, c) => mix(hash(i, j + b, k + c), hash(i + 1, j + b, k + c), u)
    return mix(mix(row(0, 0), row(1, 0), v), mix(row(0, 1), row(1, 1), v), w)
  }
}
export const layered = (seed, size, octaves = 5, fold = v => v) => {
  const list = range(0, octaves).map(o => ({ f: noise3(seed + o * 17), k: size * 2.03 ** o, amp: 0.52 ** o })), whole = list.reduce((s, l) => s + l.amp, 0)
  return p => clamp((list.reduce((s, { f, k, amp }) => s + fold(f([p[0] * k + 31, p[1] * k + 47, p[2] * k + 59])) * amp, 0) / whole - 0.5) * 1.75 + 0.5, 0, 1)
}
export const ridged = (seed, size, octaves = 4) => layered(seed, size, octaves, v => 1 - Math.abs(v * 2 - 1))
export const warped = (f, seed, size, far) => {
  const push = [0, 1, 2].map(i => layered(seed + i * 5, size, 3))
  return p => f(p.map((v, i) => v + (push[i](p) - 0.5) * far))
}
export const onBall = (lon, lat) => [Math.sin(lon) * Math.cos(lat), Math.sin(lat), Math.cos(lon) * Math.cos(lat)]

// Every step from one colour to the next is dithered along its whole length, as the renderer smooths it back into shades
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
export const fade = (ramp, v, x, y) => ramp[Math.min(ramp.length - 1, Math.floor(clamp(v, 0, 1) * (ramp.length - 1) + (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16))]
